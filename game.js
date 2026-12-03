const board = document.getElementById("candyBoard");
const scoreBox = document.querySelector(".score-box");

const width = 8;
const sweets = ["🍬", "🍭", "🍒", "🍇", "🍋", "🍊", "🍓"];

let candies = [];
let cells = [];
let score = 0;
let selected = null;
let busy = false;
let startIndex = null;

function updateScore() {
  scoreBox.textContent = "⭐ Score: " + score;
}

function createBoard() {
  board.innerHTML = "";
  cells = [];
  candies = [];

  for (let i = 0; i < 64; i++) {
    const cell = document.createElement("div");
    cell.className = "candy";
    cell.dataset.index = i;
    board.appendChild(cell);
    cells.push(cell);
  }

  for (let i = 0; i < 64; i++) {
    let candy;
    do {
      candy = Math.floor(Math.random() * sweets.length);
      candies[i] = candy;
    } while (
      (i % width >= 2 &&
       candies[i] === candies[i - 1] &&
       candies[i] === candies[i - 2]) ||
      (i >= width * 2 &&
       candies[i] === candies[i - width] &&
       candies[i] === candies[i - width * 2])
    );
  }

  drawBoard();
}

function drawBoard() {
  cells.forEach((cell, i) => {
    cell.textContent = sweets[candies[i]];
    cell.style.outline =
      selected === i ? "3px solid white" : "none";
  });
}

function findMatches() {
  const matches = new Set();

  for (let r = 0; r < width; r++) {
    for (let c = 0; c < width; c++) {
      const i = r * width + c;

      if (c <= 5 &&
          candies[i] === candies[i + 1] &&
          candies[i] === candies[i + 2]) {
        let j = c;
        while (j < width && candies[r * width + j] === candies[i]) {
          matches.add(r * width + j);
          j++;
        }
      }

      if (r <= 5 &&
          candies[i] === candies[i + width] &&
          candies[i] === candies[i + width * 2]) {
        let j = r;
        while (j < width && candies[j * width + c] === candies[i]) {
          matches.add(j * width + c);
          j++;
        }
      }
    }
  }

  return matches;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function clearMatches() {
  let matches = findMatches();

  while (matches.size > 0) {
    score += matches.size * 10;
    updateScore();

    matches.forEach(i => {
      cells[i].style.transform = "scale(0)";
      cells[i].style.opacity = "0";
    });

    await sleep(180);

    matches.forEach(i => {
      candies[i] = null;
      cells[i].style.transform = "";
      cells[i].style.opacity = "1";
    });

    for (let col = 0; col < width; col++) {
      const remaining = [];

      for (let row = width - 1; row >= 0; row--) {
        const value = candies[row * width + col];
        if (value !== null) remaining.push(value);
      }

      while (remaining.length < width) {
        remaining.push(Math.floor(Math.random() * sweets.length));
      }

      for (let row = width - 1; row >= 0; row--) {
        candies[row * width + col] =
          remaining[width - 1 - row];
      }
    }

    drawBoard();
    matches = findMatches();
    await sleep(180);
  }
}

async function swap(a, b) {
  if (busy || a === b) return;

  const rowA = Math.floor(a / width);
  const colA = a % width;
  const rowB = Math.floor(b / width);
  const colB = b % width;

  if (Math.abs(rowA - rowB) + Math.abs(colA - colB) !== 1) {
    selected = null;
    drawBoard();
    return;
  }

  busy = true;
  [candies[a], candies[b]] = [candies[b], candies[a]];
  drawBoard();

  if (findMatches().size > 0) {
    selected = null;
    await sleep(120);
    await clearMatches();
  } else {
    await sleep(150);
    [candies[a], candies[b]] = [candies[b], candies[a]];
    drawBoard();
  }

  selected = null;
  busy = false;
  drawBoard();
}

board.addEventListener("pointerdown", event => {
  if (busy) return;

  const cell = event.target.closest(".candy");
  if (!cell) return;

  event.preventDefault();
  startIndex = Number(cell.dataset.index);
});

board.addEventListener("pointerup", async event => {
  if (busy || startIndex === null) return;

  const start = startIndex;
  startIndex = null;

  const target = document.elementFromPoint(
    event.clientX,
    event.clientY
  );

  const cell = target && target.closest(".candy");
  const end = cell && board.contains(cell)
    ? Number(cell.dataset.index)
    : start;

  if (end !== start) {
    selected = null;
    await swap(start, end);
  } else if (selected !== null && selected !== start) {
    const previous = selected;
    selected = null;
    await swap(previous, start);
  } else {
    selected = start;
    drawBoard();
  }
});

board.addEventListener("pointercancel", () => {
  startIndex = null;
});

createBoard();
updateScore();
