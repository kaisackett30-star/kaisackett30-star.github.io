const player = { x: 24, feet: 52, speedY: 0, grounded: false };
const halfWidth = 8;
const bodyHeight = 50;
let keys = {};
let stageNumber = 0;
let stages = [];
let hazards = [];
let portfolio;
let guide;

function setup() {
  portfolio = document.getElementById("portfolio-box");
  portfolio.style.position = "relative";

  guide = document.createElement("div");
  guide.style.textAlign = "center";
  guide.style.marginBottom = "3.5rem";
  portfolio.querySelector("h1").after(guide);

  startStage(0);
  const canvas = createCanvas(portfolio.clientWidth, portfolio.clientHeight);
  canvas.parent("game-container");
  canvas.position(0, 0);
  canvas.style("pointer-events", "none");
  canvas.elt.setAttribute("aria-hidden", "true");

  measureStages();
  window.addEventListener("keydown", pressControl);
  window.addEventListener("keyup", event => { keys[event.key === " " ? "Space" : event.key] = false; });
  window.addEventListener("blur", () => { keys = {}; });
}

function windowResized() {
  resizeCanvas(portfolio.clientWidth, portfolio.clientHeight);
  measureStages();
  startStage(stageNumber);
}

function measureStages() {
  const box = portfolio.getBoundingClientRect();
  const left = box.left + portfolio.clientLeft;
  const top = box.top + portfolio.clientTop;
  const range = document.createRange();
  stages = [];
  hazards = [];

  for (const paragraph of portfolio.querySelectorAll("p")) {
    const bounds = paragraph.getBoundingClientRect();
    const platforms = [];
    for (const node of paragraph.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      for (const line of range.getClientRects()) {
        platforms.push({ left: line.left - left, right: line.right - left, top: line.top - top });
      }
    }
    stages.push({ platforms, entry: bounds.top - top - 8, floor: bounds.bottom - top + 4 });
  }

  for (const word of portfolio.querySelectorAll(".red")) {
    for (const line of word.getClientRects()) {
      hazards.push({ left: line.left - left, right: line.right - left,
        top: line.top - top, bottom: line.bottom - top });
    }
  }
}

function startStage(number) {
  stageNumber = number;
  player.x = 24;
  player.feet = number === 0 ? 52 : stages[number].entry;
  player.speedY = 0;
  player.grounded = false;
  guide.textContent = "Stage " + (number + 1) + " of " + portfolio.querySelectorAll("p").length +
    " | Left/Right to move, Space/Up to jump. Avoid red text. Go right to advance.";
}

function pressControl(event) {
  const code = event.key === " " ? "Space" : event.key;
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(code)) return;
  if (document.activeElement.matches("a, button")) return;
  event.preventDefault();
  keys[code] = true;
  if (!event.repeat && code === "ArrowLeft") player.x -= 1;
  if (!event.repeat && code === "ArrowRight") player.x += 1;
  if (!event.repeat && player.grounded && (code === "Space" || code === "ArrowUp")) {
    player.speedY = -9;
    player.grounded = false;
  }
}

function overlaps(line) {
  return player.x + halfWidth > line.left && player.x - halfWidth < line.right;
}

function movePlayer() {
  let direction = 0;
  if (keys.ArrowLeft) direction -= 1;
  if (keys.ArrowRight) direction += 1;
  player.x = constrain(player.x + direction * 2, halfWidth, width - halfWidth);

  const stage = stages[stageNumber];
  player.speedY += 0.25;
  const nextFeet = player.feet + player.speedY;
  player.grounded = false;
  let ground = stage.floor;
  if (player.speedY >= 0) {
    for (const line of stage.platforms) {
      if (overlaps(line) && player.feet <= line.top && nextFeet >= line.top) {
        ground = Math.min(ground, line.top);
      }
    }
  }

  if (player.speedY >= 0 && nextFeet >= ground) {
    player.feet = ground;
    player.speedY = 0;
    player.grounded = true;
  } else {
    player.feet = Math.max(bodyHeight, nextFeet);
    if (nextFeet < bodyHeight) player.speedY = 0;
  }

  for (const red of hazards) {
    if (overlaps(red) && player.feet >= red.top && player.feet - bodyHeight < red.bottom) {
      startStage(0);
      return;
    }
  }

  if (player.x >= width - halfWidth && stageNumber < stages.length - 1) {
    startStage(stageNumber + 1);
  }
}

function draw() {
  clear();
  movePlayer();

  stroke(216, 208, 237);
  for (const stage of stages) line(12, stage.floor, width - 12, stage.floor);

  translate(player.x, player.feet);
  scale(0.55);
  translate(0, -77);
  stroke(32, 27, 53);
  fill(240, 200, 170);
  circle(0, 0, 26);
  fill(80, 50, 20);
  arc(0, -5, 28, 24, PI, TWO_PI);
  fill(240, 200, 170);
  rect(-4, 10, 8, 7);
  fill(40, 180, 70);
  rect(-15, 17, 30, 35, 5);
  fill(40, 90, 255);
  rect(-12, 52, 12, 25);
  rect(1, 52, 12, 25);
}
