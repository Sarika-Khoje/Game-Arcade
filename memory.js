const memoryBoard = document.getElementById("memoryBoard");
const memoryMoves = document.getElementById("memoryMoves");
const memoryBest = document.getElementById("memoryBest");
const memoryStatus = document.getElementById("memoryStatus");
const memoryReset = document.getElementById("memoryReset");

let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let memoryLocked = false;
let memoryBestScore = Number(localStorage.getItem("memoryBest") || 0);

memoryBest.textContent = memoryBestScore ? String(memoryBestScore).padStart(2, "0") : "--";

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resetMemory() {
  const symbols = ["◆", "▲", "●", "✚", "■", "★", "⬢", "✦"];
  memoryCards = shuffle([...symbols, ...symbols]);
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  memoryLocked = false;
  memoryMoves.textContent = "00";
  memoryStatus.textContent = "MATCH ALL SYMBOLS";
  drawMemory();
}

function drawMemory() {
  memoryBoard.innerHTML = "";
  memoryCards.forEach((symbol, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.index = index;
    card.dataset.symbol = symbol;
    card.textContent = symbol;
    card.setAttribute("aria-label", "Face-down card");
    card.addEventListener("click", () => flipMemoryCard(card, index));
    memoryBoard.appendChild(card);
  });
}

function flipMemoryCard(card, index) {
  if (memoryLocked || card.classList.contains("flipped") || card.classList.contains("matched")) return;

  card.classList.add("flipped");
  card.setAttribute("aria-label", `Card: ${memoryCards[index]}`);
  flippedCards.push({ card, index });

  if (flippedCards.length === 2) {
    moves++;
    memoryMoves.textContent = String(moves).padStart(2, "0");
    checkMemoryPair();
  }
}

function checkMemoryPair() {
  const [first, second] = flippedCards;
  if (memoryCards[first.index] === memoryCards[second.index]) {
    first.card.classList.add("matched");
    second.card.classList.add("matched");
    flippedCards = [];
    matchedPairs++;
    if (matchedPairs === 8) {
      memoryStatus.textContent = "ALL MATCHED";
      if (!memoryBestScore || moves < memoryBestScore) {
        memoryBestScore = moves;
        memoryBest.textContent = String(memoryBestScore).padStart(2, "0");
        localStorage.setItem("memoryBest", memoryBestScore);
      }
    }
  } else {
    memoryLocked = true;
    memoryStatus.textContent = "NOT A MATCH";
    window.setTimeout(() => {
      first.card.classList.remove("flipped");
      second.card.classList.remove("flipped");
      first.card.setAttribute("aria-label", "Face-down card");
      second.card.setAttribute("aria-label", "Face-down card");
      flippedCards = [];
      memoryLocked = false;
      memoryStatus.textContent = "MATCH ALL SYMBOLS";
    }, 650);
  }
}

memoryReset.addEventListener("click", resetMemory);
resetMemory();
