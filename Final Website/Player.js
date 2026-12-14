const start = { x: 24, y: 24 };
let playerX = start.x;
let playerY = start.y;
let portfolio;

function setup() {
  portfolio = document.getElementById("portfolio-box");
  portfolio.style.position = "relative";
  const canvas = createCanvas(portfolio.clientWidth, portfolio.clientHeight);
  canvas.parent("game-container");
  canvas.position(0, 0);
  canvas.style("pointer-events", "none");
  window.addEventListener("keydown", movePlayer);
}

function windowResized() {
  resizeCanvas(portfolio.clientWidth, portfolio.clientHeight);
}

function movePlayer(event) {
  if (!event.key.startsWith("Arrow")) return;
  event.preventDefault();

  const speed = 8;
  if (event.key === "ArrowLeft") playerX -= speed;
  if (event.key === "ArrowRight") playerX += speed;
  if (event.key === "ArrowUp") playerY -= speed;
  if (event.key === "ArrowDown") playerY += speed;

  playerX = constrain(playerX, 16, width - 16);
  playerY = constrain(playerY, 15, height - 78);

  if (touchesRedText()) {
    playerX = start.x;
    playerY = start.y;
  }
}

function touchesRedText() {
  const area = portfolio.getBoundingClientRect();
  const left = area.left + portfolio.clientLeft + playerX - 15;
  const top = area.top + portfolio.clientTop + playerY - 13;

  for (const word of portfolio.querySelectorAll(".red")) {
    for (const line of word.getClientRects()) {
      if (left < line.right && left + 30 > line.left &&
          top < line.bottom && top + 90 > line.top) return true;
    }
  }
  return false;
}

function draw() {
  clear();
  fill(240, 200, 170);
  circle(playerX, playerY, 26);
  fill(80, 50, 20);
  arc(playerX, playerY - 5, 28, 24, PI, TWO_PI);
  fill(240, 200, 170);
  rect(playerX - 4, playerY + 10, 8, 7);
  fill(40, 180, 70);
  rect(playerX - 15, playerY + 17, 30, 35, 5);
  fill(40, 90, 255);
  rect(playerX - 12, playerY + 52, 12, 25);
  rect(playerX + 1, playerY + 52, 12, 25);
}
