const tttBoard = document.getElementById("tttBoard");
const tttStatus = document.getElementById("tttStatus");
const tttReset = document.getElementById("tttReset");
const tttPlayerScore = document.getElementById("tttPlayerScore");
const tttCpuScore = document.getElementById("tttCpuScore");

let tttCells = Array(9).fill("");
let tttActive = true;
let tttPlayerWins = Number(localStorage.getItem("tttPlayerWins") || 0);
let tttCpuWins = Number(localStorage.getItem("tttCpuWins") || 0);

tttPlayerScore.textContent = tttPlayerWins;
tttCpuScore.textContent = tttCpuWins;

function drawTtt(winningLine = []) {
  tttBoard.innerHTML = "";
  tttCells.forEach((value, index) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = `ttt-cell${value.toLowerCase() === "o" ? " o" : ""}${winningLine.includes(index) ? " win" : ""}`;
    cell.textContent = value;
    cell.setAttribute("aria-label", value ? `Cell ${index + 1}: ${value}` : `Empty cell ${index + 1}`);
    cell.addEventListener("click", () => playerMove(index));
    tttBoard.appendChild(cell);
  });
}

function getTttResult(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (const line of lines) {
    if (board[line[0]] && line.every(index => board[index] === board[line[0]])) {
      return { winner: board[line[0]], line };
    }
  }
  return board.every(Boolean) ? { winner: "draw", line: [] } : null;
}

function playerMove(index) {
  if (!tttActive || tttCells[index]) return;
  tttCells[index] = "X";
  let result = getTttResult(tttCells);
  if (result) {
    finishTtt(result);
    return;
  }

  tttActive = false;
  tttStatus.textContent = "CPU THINKING...";
  drawTtt();
  window.setTimeout(cpuMove, 380);
}

function cpuMove() {
  const move = findCpuMove();
  if (move !== null) tttCells[move] = "O";
  tttActive = true;

  const result = getTttResult(tttCells);
  if (result) {
    finishTtt(result);
  } else {
    tttStatus.textContent = "YOUR TURN - YOU ARE X";
    drawTtt();
  }
}

function findCpuMove() {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  for (const mark of ["O", "X"]) {
    for (const line of lines) {
      const values = line.map(index => tttCells[index]);
      if (values.filter(value => value === mark).length === 2 && values.includes("")) {
        return line[values.indexOf("")];
      }
    }
  }
  if (!tttCells[4]) return 4;
  const open = tttCells.map((value, index) => value ? null : index).filter(index => index !== null);
  return open.length ? open[Math.floor(Math.random() * open.length)] : null;
}

function finishTtt(result) {
  tttActive = false;
  if (result.winner === "X") {
    tttStatus.textContent = "YOU WIN";
    tttPlayerWins++;
    tttPlayerScore.textContent = tttPlayerWins;
    localStorage.setItem("tttPlayerWins", tttPlayerWins);
  } else if (result.winner === "O") {
    tttStatus.textContent = "CPU WINS";
    tttCpuWins++;
    tttCpuScore.textContent = tttCpuWins;
    localStorage.setItem("tttCpuWins", tttCpuWins);
  } else {
    tttStatus.textContent = "DRAW";
  }
  drawTtt(result.line);
}

function resetTtt() {
  tttCells = Array(9).fill("");
  tttActive = true;
  tttStatus.textContent = "YOUR TURN - YOU ARE X";
  drawTtt();
}

tttReset.addEventListener("click", resetTtt);
drawTtt();
