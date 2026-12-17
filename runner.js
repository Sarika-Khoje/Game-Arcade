(() => {
  const canvas = document.getElementById("runnerCanvas");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("runnerOverlay");
  const overlayLabel = document.getElementById("runnerOverlayLabel");
  const overlayTitle = document.getElementById("runnerOverlayTitle");
  const startButton = document.getElementById("runnerStart");
  const distanceDisplay = document.getElementById("runnerDistance");
  const bestDisplay = document.getElementById("runnerBest");
  const coinDisplay = document.getElementById("runnerCoins");
  const statusDisplay = document.getElementById("runnerStatus");
  const trackLanes = [0, 1, 2];
  const bestKey = "jungleRunBest";

  let best = Number(localStorage.getItem(bestKey) || 0);
  let distance = 0;
  let coins = 0;
  let playerLane = 1;
  let obstacles = [];
  let running = false;
  let jumpingUntil = 0;
  let slidingUntil = 0;
  let lastFrame = 0;
  let spawnTimer = 0;
  let animationFrame = 0;
  let elapsed = 0;
  let pointerStart = null;

  bestDisplay.textContent = String(best).padStart(3, "0");

  function reset() {
    distance = 0;
    coins = 0;
    playerLane = 1;
    obstacles = [];
    jumpingUntil = 0;
    slidingUntil = 0;
    spawnTimer = 0.5;
    elapsed = 0;
    distanceDisplay.textContent = "000";
    coinDisplay.textContent = "◆ 0";
    draw();
  }

  function project(lane, progress) {
    const depth = Math.max(0, Math.min(1, progress));
    const perspective = depth * depth;
    const horizon = 135;
    const ground = 575;
    const y = horizon + (ground - horizon) * perspective;
    const trackWidth = 72 + 390 * perspective;
    const laneWidth = trackWidth / 3;
    const x = canvas.width / 2 + (lane - 1) * laneWidth;
    return { x, y, scale: 0.25 + 0.95 * perspective, laneWidth };
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#10283a");
    sky.addColorStop(0.52, "#5b594b");
    sky.addColorStop(1, "#18231e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffcf75";
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(300, 142, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#172b28";
    for (let i = 0; i < 10; i++) {
      const x = i * 72 - 20;
      const height = 50 + ((i * 37) % 70);
      ctx.fillRect(x, 210 - height, 5, height);
      ctx.beginPath();
      ctx.arc(x + 2, 205 - height, 25 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#423f31";
    ctx.beginPath();
    ctx.moveTo(260, 145);
    ctx.lineTo(340, 145);
    ctx.lineTo(530, 600);
    ctx.lineTo(70, 600);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 219, 140, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 145);
    ctx.lineTo(70, 600);
    ctx.moveTo(340, 145);
    ctx.lineTo(530, 600);
    ctx.stroke();

    const stripeOffset = (elapsed * 220) % 90;
    for (const boundary of [0.333, 0.666]) {
      for (let i = 0; i < 8; i++) {
        const progress = (i * 0.13 + stripeOffset / 600) % 1;
        const point = project(boundary === 0.333 ? 0.5 : 1.5, progress);
        ctx.fillStyle = `rgba(255, 224, 159, ${0.1 + progress * 0.28})`;
        ctx.fillRect(point.x - 1, point.y, 2 + progress * 2, 2 + progress * 6);
      }
    }

    ctx.fillStyle = "#8b7044";
    ctx.fillRect(0, 576, canvas.width, 24);
  }

  function drawObstacle(obstacle) {
    const point = project(obstacle.lane, obstacle.progress);
    const scale = point.scale;
    const width = point.laneWidth * 0.46;
    const height = width * (obstacle.type === "gate" ? 0.85 : 0.75);
    const x = point.x - width / 2;
    const y = point.y - height;

    ctx.save();
    if (obstacle.type === "block") {
      ctx.fillStyle = "#71604a";
      roundedRect(x, y, width, height, 8 * scale);
      ctx.fillStyle = "#99805b";
      ctx.fillRect(x + width * 0.12, y + height * 0.16, width * 0.76, height * 0.12);
      ctx.fillStyle = "#4a4034";
      ctx.fillRect(x + width * 0.12, y + height * 0.55, width * 0.76, height * 0.1);
    } else if (obstacle.type === "barrier") {
      ctx.fillStyle = "#e07839";
      roundedRect(x, y + height * 0.45, width, height * 0.55, 5 * scale);
      ctx.fillStyle = "#ffca62";
      ctx.fillRect(x, y + height * 0.43, width, Math.max(3, 5 * scale));
      ctx.fillStyle = "#573e2d";
      ctx.fillRect(x + width * 0.12, y + height * 0.72, width * 0.76, Math.max(2, 3 * scale));
    } else if (obstacle.type === "gate") {
      ctx.fillStyle = "#b87941";
      ctx.fillRect(x, y, width * 0.16, height);
      ctx.fillRect(x + width * 0.84, y, width * 0.16, height);
      ctx.fillStyle = "#db4938";
      ctx.fillRect(x, y, width, height * 0.2);
      ctx.fillStyle = "#29241e";
      ctx.fillRect(x + width * 0.16, y + height * 0.1, width * 0.68, height * 0.15);
    } else {
      ctx.save();
      ctx.translate(point.x, y + height * 0.4);
      ctx.fillStyle = "#ffcf5a";
      ctx.shadowColor = "#ffcf5a";
      ctx.shadowBlur = 12 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, 11 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPlayer() {
    const x = canvas.width / 2 + (playerLane - 1) * 154;
    const now = performance.now();
    const jumping = now < jumpingUntil;
    const sliding = now < slidingUntil;
    const jumpHeight = jumping ? 70 * Math.sin(((jumpingUntil - now) / 650) * Math.PI) : 0;
    const baseY = 548 - jumpHeight;

    ctx.save();
    ctx.translate(x, baseY);
    if (sliding) {
      ctx.fillStyle = "#32e6ff";
      roundedRect(-32, -32, 64, 28, 12);
      ctx.fillStyle = "#edf7ff";
      ctx.beginPath();
      ctx.arc(26, -25, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.beginPath();
      ctx.ellipse(0, 2 + jumpHeight, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#32e6ff";
      roundedRect(-23, -78, 46, 60, 12);
      ctx.fillStyle = "#edf7ff";
      ctx.beginPath();
      ctx.arc(0, -94, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#263a4d";
      ctx.fillRect(-18, -101, 36, 8);
      ctx.fillStyle = "#ffcf5a";
      ctx.fillRect(-18, -20, 14, 20);
      ctx.fillRect(4, -20, 14, 20);
    }
    ctx.restore();
  }

  function draw() {
    drawBackground();
    obstacles
      .filter(item => item.progress > 0)
      .sort((a, b) => a.progress - b.progress)
      .forEach(drawObstacle);
    drawPlayer();
  }

  function spawnEntity() {
    const lane = Math.floor(Math.random() * 3);
    const roll = Math.random();
    const type = roll < 0.4 ? "coin" : roll < 0.64 ? "block" : roll < 0.83 ? "barrier" : "gate";
    obstacles.push({ lane, type, progress: 0, collected: false });
    if (type !== "coin" && Math.random() < 0.42) {
      const coinLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
      obstacles.push({ lane: coinLane, type: "coin", progress: 0, collected: false });
    }
  }

  function endRun() {
    running = false;
    cancelAnimationFrame(animationFrame);
    const finalDistance = Math.floor(distance);
    overlayLabel.textContent = `DISTANCE ${finalDistance} M · ${coins} COINS`;
    overlayTitle.textContent = "RUN OVER";
    startButton.textContent = "RUN AGAIN";
    overlay.classList.remove("hidden");
  }

  function frame(timestamp) {
    if (!running) return;
    const delta = Math.min((timestamp - lastFrame) / 1000 || 0, 0.04);
    lastFrame = timestamp;
    elapsed += delta;
    const speed = 0.37 + Math.min(distance / 1400, 0.42);
    distance += delta * speed * 28;
    distanceDisplay.textContent = String(Math.floor(distance)).padStart(3, "0");

    spawnTimer -= delta;
    if (spawnTimer <= 0) {
      spawnEntity();
      spawnTimer = Math.max(0.72, 1.12 - distance / 2200) + Math.random() * 0.25;
    }

    for (const item of obstacles) {
      item.progress += delta * speed;
      if (item.type === "coin" && !item.collected && item.lane === playerLane && item.progress > 0.87 && item.progress < 1.03) {
        item.collected = true;
        coins++;
        coinDisplay.textContent = `◆ ${coins}`;
      }
      if (item.type !== "coin" && item.lane === playerLane && item.progress > 0.9 && item.progress < 1.02) {
        const jumping = performance.now() < jumpingUntil;
        const sliding = performance.now() < slidingUntil;
        const avoided = (item.type === "barrier" && jumping) || (item.type === "gate" && sliding);
        if (!avoided) {
          endRun();
          return;
        }
        item.progress = 1.03;
      }
    }
    obstacles = obstacles.filter(item => item.progress < 1.1 && !(item.type === "coin" && item.collected));

    if (Math.floor(distance) > best) {
      best = Math.floor(distance);
      bestDisplay.textContent = String(best).padStart(3, "0");
      localStorage.setItem(bestKey, String(best));
    }

    draw();
    animationFrame = requestAnimationFrame(frame);
  }

  function startRun() {
    cancelAnimationFrame(animationFrame);
    reset();
    running = true;
    overlay.classList.add("hidden");
    statusDisplay.textContent = "← → CHANGE LANES · ↑ JUMP · ↓ SLIDE";
    lastFrame = performance.now();
    animationFrame = requestAnimationFrame(frame);
  }

  function moveLane(amount) {
    if (!running) return;
    playerLane = Math.max(0, Math.min(2, playerLane + amount));
  }

  function jump() {
    if (!running) return;
    jumpingUntil = performance.now() + 650;
    slidingUntil = 0;
  }

  function slide() {
    if (!running) return;
    slidingUntil = performance.now() + 650;
    jumpingUntil = 0;
  }

  function handleAction(action) {
    if (action === "left") moveLane(-1);
    else if (action === "right") moveLane(1);
    else if (action === "jump") jump();
    else if (action === "slide") slide();
  }

  startButton.addEventListener("click", startRun);
  document.querySelectorAll("[data-runner-action]").forEach(button => {
    button.addEventListener("click", () => handleAction(button.dataset.runnerAction));
  });

  window.addEventListener("keydown", event => {
    if (!document.getElementById("runner-game").classList.contains("active")) return;
    const actions = {
      ArrowLeft: "left",
      a: "left",
      A: "left",
      ArrowRight: "right",
      d: "right",
      D: "right",
      ArrowUp: "jump",
      w: "jump",
      W: "jump",
      " ": "jump",
      ArrowDown: "slide",
      s: "slide",
      S: "slide"
    };
    if (actions[event.key]) {
      event.preventDefault();
      handleAction(actions[event.key]);
    }
  });

  canvas.addEventListener("pointerdown", event => {
    pointerStart = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointerup", event => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) handleAction(dx < 0 ? "left" : "right");
    else handleAction(dy < 0 ? "jump" : "slide");
  });

  window.jungleRun = {
    stop() {
      running = false;
      cancelAnimationFrame(animationFrame);
      reset();
      overlayLabel.textContent = "DODGE, JUMP, SLIDE";
      overlayTitle.textContent = "READY TO RUN?";
      startButton.textContent = "START RUN";
      overlay.classList.remove("hidden");
    }
  };

  draw();
})();
