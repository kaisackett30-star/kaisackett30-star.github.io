const playerHeight = 38;
const moveSpeed = 6.5;
const gravity = 0.42;

let x = 24;
let feet = 52;
let fallSpeed = 0;
let grounded = false;
let stage = 0;
let stages = [];
let box; //game container
let guide; //instructions
let lastParagraph;
let digHint;
let continueButton;
let number = 1

function setup() {
  box = document.getElementById("portfolio-box");
  // Makes the canvas and guide use the portfolio box as their positioning reference.
  box.style.position = "relative";

  guide = document.createElement("div");
  guide.style.textAlign = "center";
  guide.style.marginBottom = "3.5rem";
  box.querySelector("h1").after(guide);
  guide.textContent = "Arrows to move, Space or Up to jump. Avoid red. Go right to advance.";
  //movement instructions

  let canvas = createCanvas(box.clientWidth, box.clientHeight);
  canvas.parent("game-container");
  canvas.position(0, 0);
  canvas.style("pointer-events", "none");
  canvas.elt.setAttribute("aria-hidden", "true");
  //creates canvas for entire portfolio
  continueButton = box.querySelector(".continue-button");
  let paragraphs = box.querySelectorAll("p");
  lastParagraph = paragraphs[paragraphs.length - 1];
  setUpDigging();
  measureText();
  //click a word to delete itExpa
}

function setUpDigging() {
  // Split on whitespace and then wrap only words, preserving the paragraph's original spacing.
  let parts = lastParagraph.textContent.split(/(\s+)/);
  lastParagraph.textContent = "";
  lastParagraph.style.position = "relative";

  for (let part of parts) {
    if (part.trim()) {
      let word = document.createElement("span");
      word.className = "dig-word";
      word.textContent = part;
      lastParagraph.append(word);
    } else {
      lastParagraph.append(part);
    }
  }

  digHint = document.createElement("span");
  digHint.textContent = "🪏 Dig? Click a word to make a hole.";
  digHint.style.cssText = "position:absolute; bottom:calc(100% + 1.25rem); left:0; width:100%; text-align:right; pointer-events:none";
  digHint.hidden = true;
  lastParagraph.append(digHint);
  lastParagraph.addEventListener("click", digWord);
}

function digWord(event) {
  let word = event.target;
  if (stage !== stages.length - 1 || !word.matches(".dig-word")) return;

  // Keep the gap the same size so the other words stay in place.
  // Hidden words remain in the DOM layout, but are removed from collision data.
  word.style.visibility = "hidden";
  stages[stage].text = stages[stage].text.filter(platform => platform.element !== word);
}

function draw() {
  clear();

  // keyIsDown() provides continuous movement when an arrow key is held.
  if (keyIsDown("ArrowLeft")) x -= moveSpeed;
  if (keyIsDown("ArrowRight")) x += moveSpeed;
  x = constrain(x, 8, width - 8);
  if (x === width - 8 && stage < stages.length - 1) startStage(stage + 1);

  // Save oldFeet so landing can detect crossing a platform from above.
  let oldFeet = feet;
  fallSpeed += gravity;
  feet = max(playerHeight, feet + fallSpeed);
  if (feet === playerHeight) fallSpeed = 0;

  // The paragraph floor is the fallback; visible text/platforms can raise the floor.
  let ground = stages[stage].floor;
  let onContinue = false;
  for (let word of stages[stage].text) {
    // Skip the platform if the player's horizontal center area is outside it.
    if (x + 6 <= word.left || x - 6 >= word.right) continue;
    if (word.red && feet >= word.top && feet - playerHeight < word.bottom) {
      startStage(0);
      return;
    }
    // Only landing from above is valid; this makes platforms one-way surfaces.
    if (!word.red && oldFeet <= word.top && word.top < ground) {
      ground = word.top;
      onContinue = word.element === continueButton;
    }
  }

  grounded = feet >= ground;
  if (grounded) {
    if (onContinue) {
      startStage(0);
      continueButton.click();
      return;
    }
    feet = ground;
    fallSpeed = 0;
  }

  drawPlayer();
}

function keyPressed(event) {
  // Do not hijack keyboard controls while the user is interacting with a link or button.
  if (document.activeElement.matches("a, button")) return;
  if (!event.repeat && event.key === "ArrowLeft") x -= 2;
  if (!event.repeat && event.key === "ArrowRight") x += 2;
  if (event.key === " " || event.key === "ArrowUp") {
    if (grounded && !event.repeat) fallSpeed = -5.8;
    return false;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") return false;
}

function startStage(stageNumber = number) {
  stage = stageNumber;
  // Digging is available only on the final paragraph/stage.
  digHint.hidden = stage !== stages.length - 1;
  lastParagraph.style.cursor = digHint.hidden ? "" : "pointer";
  x = 24;
  feet = 52;
  if (stage > 0) feet = stages[stage].entry;
  fallSpeed = 0;
  grounded = false;
}

// Get the text's position so collisions still work when the lines wrap.
// Range client rects measure the actual rendered locations, not just the paragraph box.
function measureText() {
  let boxRect = box.getBoundingClientRect();
  let left = boxRect.left + box.clientLeft;
  let top = boxRect.top + box.clientTop;
  let range = document.createRange();
  stages = [];

  for (let paragraph of box.querySelectorAll("p")) {
    let bounds = paragraph.getBoundingClientRect();
    // entry starts players just below the top of a paragraph; floor is paragraph-relative.
    let row = { text: [], entry: bounds.top - top - 8, floor: bounds.bottom - top };
    for (let part of paragraph.childNodes) {
      let red = part.nodeName === "SPAN" && part.classList.contains("red");
      let word = part.nodeName === "SPAN" && part.classList.contains("dig-word");
      if (part.nodeType === Node.TEXT_NODE && !part.textContent.trim()) continue;
      if (part.nodeType !== Node.TEXT_NODE && !red && !word) continue;
      range.selectNodeContents(part);
      for (let rect of range.getClientRects()) {
        // Convert viewport-relative rectangles into coordinates local to the canvas box.
        row.floor = min(row.floor, rect.top - top);
        row.text.push({ left: rect.left - left, right: rect.right - left,
          top: rect.top - top, bottom: rect.bottom - top, red: red, element: part });
      }
    }
    stages.push(row);
  }

  let button = continueButton.getBoundingClientRect();
  let lastStage = stages[stages.length - 1];
  closeWordGaps(lastStage);
  lastStage.floor = button.bottom - top + 4;
  lastStage.text.push({ left: button.left - left, right: button.right - left,
    top: button.top - top, element: continueButton });
}

function closeWordGaps(row) {
  for (let i = 0; i < row.text.length; i++) {
    let word = row.text[i];
    let before = row.text[i - 1];
    let after = row.text[i + 1];

    // The first word starts at the left edge and each line ends at the right edge.
    if (!before || before.top !== word.top) word.left = 0;
    if (after && after.top === word.top) {
      // Share an exact midpoint between neighboring words to avoid a gap.
      let middle = (word.right + after.left) / 2;
      word.right = middle;
      after.left = middle;
    } else {
      word.right = box.clientWidth;
    }
  }

  // Keep dug holes when the browser remeasures the text.
  row.text = row.text.filter(word => word.element.style.visibility !== "hidden");
}

function windowResized() {
  resizeCanvas(box.clientWidth, box.clientHeight, true);
  measureText();
  startStage(stage);
}

function drawPlayer() {
  translate(x, feet);
  scale(0.42);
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
