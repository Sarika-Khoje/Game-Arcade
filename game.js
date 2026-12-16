const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayLabel = document.getElementById("overlayLabel");
const overlayTitle = document.getElementById("overlayTitle");
const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");

const size = 20;
const cell = canvas.width / size;
let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("neonSnakeBest") || 0);
let running = false;
let paused = false;
let timer = null;
let speed = 110;

bestEl.textContent = String(best).padStart(3, "0");

function reset() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = 110;
  scoreEl.textContent = "000";
  spawnFood();
  draw();
}

function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * size),
      y: Math.floor(Math.random() * size)
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function draw() {
  ctx.fillStyle = "#101827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(80, 110, 140, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 1; i < size; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(canvas.width, i * cell);
    ctx.stroke();
  }

  ctx.save();
  ctx.shadowColor = "#32e6ff";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#32e6ff";
  snake.forEach((segment, index) => {
    const inset = index === 0 ? 2 : 4;
    ctx.fillRect(segment.x * cell + inset, segment.y * cell + inset, cell - inset * 2, cell - inset * 2);
  });
  ctx.restore();

  ctx.save();
  ctx.translate(food.x * cell + cell / 2, food.y * cell + cell / 2);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = "#ff3da6";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff3da6";
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
}

function tick() {
  if (!running || paused) return;

  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitWall = head.x < 0 || head.x >= size || head.y < 0 || head.y >= size;
  const hitSelf = snake.some(segment => segment.x === head.x && segment.y === head.y);
  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score).padStart(3, "0");
    if (score > best) {
      best = score;
      bestEl.textContent = String(best).padStart(3, "0");
      localStorage.setItem("neonSnakeBest", String(best));
    }
    spawnFood();
    if (speed > 55) {
      speed -= 2;
      clearInterval(timer);
      timer = setInterval(tick, speed);
    }
  } else {
    snake.pop();
  }

  draw();
}

function startGame() {
  clearInterval(timer);
  reset();
  running = true;
  paused = false;
  pauseButton.textContent = "PAUSE";
  overlay.classList.add("hidden");
  timer = setInterval(tick, speed);
}

function endGame() {
  running = false;
  clearInterval(timer);
  overlayLabel.textContent = `FINAL SCORE ${String(score).padStart(3, "0")}`;
  overlayTitle.textContent = "GAME OVER";
  startButton.textContent = "TRY AGAIN";
  overlay.classList.remove("hidden");
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  pauseButton.textContent = paused ? "RESUME" : "PAUSE";
  if (paused) {
    overlayLabel.textContent = "GAME PAUSED";
    overlayTitle.textContent = "STAND BY";
    startButton.textContent = "RESUME";
  } else {
    overlay.classList.add("hidden");
  }
}

function setDirection(x, y) {
  if (!running || paused) return;
  if (direction.x === -x && direction.y === -y) return;
  nextDirection = { x, y };
}

const keyDirections = {
  ArrowUp: [0, -1],
  w: [0, -1],
  W: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  S: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  A: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  D: [1, 0]
};

window.addEventListener("keydown", event => {
  if (keyDirections[event.key]) {
    event.preventDefault();
    setDirection(...keyDirections[event.key]);
  } else if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    if (document.getElementById("snake-game").classList.contains("active")) {
      if (!running) startGame();
      else togglePause();
    }
  } else if (event.key === "Escape") {
    togglePause();
  }
});

document.querySelectorAll("[data-direction]").forEach(button => {
  button.addEventListener("click", () => {
    const directions = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0]
    };
    setDirection(...directions[button.dataset.direction]);
  });
});

startButton.addEventListener("click", () => {
  if (paused) {
    togglePause();
  } else {
    startGame();
  }
});

pauseButton.addEventListener("click", togglePause);

reset();

window.snakeGame = {
  stop() {
    running = false;
    paused = false;
    clearInterval(timer);
    reset();
    overlayLabel.textContent = "READY?";
    overlayTitle.textContent = "PRESS START";
    startButton.textContent = "START GAME";
    overlay.classList.remove("hidden");
  }
};
