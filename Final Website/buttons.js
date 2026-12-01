let width = windowWidth
let height = windowHeight

function setup() {
  createCanvas(width, height);
}

function draw() {
  background(205);
  fill(150);
  ellipse(width/2,height/4,width/10,height/20);
  

  fill(255);
  textSize(24);
  textAlign(horizontalAlign, verticalAlign);
  fill("#00ff8c")
  text("Continue to Games", width/2, height/4);
  
  
}

