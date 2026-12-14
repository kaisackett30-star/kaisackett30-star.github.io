let playerX;
let playerY;

let box;
let bounds;

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent("game-container");
    canvas.position(0, 0);
    canvas.style('z-index','9999');
    canvas.style('position','fixed');
    canvas.style('pointer-events','none');

    box = document.getElementById("portfolio-box");
    bounds = box.getBoundingClientRect();

    playerX = bounds.left + bounds.width / 5
    playerY = bounds.top + bounds.height / 2

}
function draw() {
    clear();
    drawPlayer();
}
function drawPlayer() {
// Same person from Night Drawing
// Head
fill(240, 200, 170);
circle(playerX, playerY, 26);

// The Hair
fill(80, 50, 20);
arc(playerX, playerY - 5, 28, 24, PI, TWO_PI);

// The Neck
fill(240, 200, 170);
rect(playerX - 4, playerY + 10, 8, 7);

// The Shirt
fill(40, 180, 70);
rect(playerX - 15, playerY + 17, 30, 35, 5);

// The Legs
fill(40, 90, 255);
rect(playerX - 12, playerY + 52, 11, 25);
rect(playerX + 1, playerY + 52, 11, 25);

if (keyIsDown("ArrowRight"))
    playerX += bounds.width * 0.005;

    if (playerX > bounds.left + bounds.width)
        playerX = bounds.left + bounds.width;
 }
