
const board = document.getElementById("candyBoard");
const scoreBox = document.querySelector(".score-box");

const width = 8;
const sweets = ["🍬", "🍭", "🍒", "🍇", "🍋", "🍊", "🍓"];
let candies = [];
let score = 0;
let selected = null;

function updateScore() {
  scoreBox.textContent = "⭐ Score: " + score;
}

function createBoard() {
  candies = [];

  for (let i = 0; i < width * width; i++) {
    candies.push(Math.floor(Math.random() * sweets.length));
  }

  drawBoard();
}

function drawBoard() {
  board.innerHTML = "";

  candies.forEach((candy, index) => {
    const cell = document.createElement("div");

    cell.className = "candy";
    cell.textContent = sweets[candy];

    if (selected === index) {
      cell.style.outline = "3px solid #ff70a6";
    }

    cell.addEventListener("click", () => selectCandy(index));

    board.appendChild(cell);
  });
}

function findMatches() {
  const matches = new Set();

  for (let row = 0; row < width; row++) {
    for (let col = 0; col < width; col++) {
      const i = row * width + col;

      if (col < width - 2 &&
          candies[i] === candies[i + 1] &&
          candies[i] === candies[i + 2]) {
        matches.add(i);
        matches.add(i + 1);
        matches.add(i + 2);
      }

      if (row < width - 2 &&
          candies[i] === candies[i + width] &&
          candies[i] === candies[i + width * 2]) {
        matches.add(i);
        matches.add(i + width);
        matches.add(i + width * 2);
      }
    }
  }

  return matches;
}

function removeMatches() {
  const matches = findMatches();

  if (matches.size === 0) return false;

  score += matches.size * 10;

  matches.forEach(index => {
    candies[index] = null;
  });

  for (let col = 0; col < width; col++) {
    let column = [];

    for (let row = width - 1; row >= 0; row--) {
      const candy = candies[row * width + col];
      if (candy !== null) column.push(candy);
    }

    while (column.length < width) {
      column.push(Math.floor(Math.random() * sweets.length));
    }

    for (let row = width - 1; row >= 0; row--) {
      candies[row * width + col] = column[width - 1 - row];
    }
  }

  updateScore();
  return true;
}

function selectCandy(index) {
  if (selected === null) {
    selected = index;
    drawBoard();
    return;
  }

  const row1 = Math.floor(selected / width);
  const col1 = selected % width;
  const row2 = Math.floor(index / width);
  const col2 = index % width;

  const adjacent =
    Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;

  if (adjacent) {
    [candies[selected], candies[index]] =
      [candies[index], candies[selected]];

    if (findMatches().size > 0) {
      while (removeMatches()) {}
    } else {
      [candies[selected], candies[index]] =
        [candies[index], candies[selected]];
    }
  }

  selected = null;
  drawBoard();
}

createBoard();
updateScore();
