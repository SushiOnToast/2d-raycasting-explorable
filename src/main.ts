import p5 from "p5";
import "./style.css";
import { CANVAS_HEIGHT, CANVAS_WIDTH, GRID_SIZE } from "./playground/settings";

type Obstacle = {
  x: number;
  y: number;
};

const sketch = (p: p5) => {
  // world state
  const obstacles: Obstacle[] = [];

  p.setup = () => {
    const canvas = p.createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    canvas.parent("canvas-container");

    p.frameRate(60);
  };

  p.draw = () => {
    // pg.flip()
    p.background("#000000");

    drawObstacles();
  };

  function drawObstacles() {
    p.stroke("#ffffff");
    p.strokeWeight(3)
    p.fill("#000000");

    for (const obstacle of obstacles) {
      p.rect(obstacle.x, obstacle.y, GRID_SIZE, GRID_SIZE);
    }
  }

  function placeObstacle() {
    // Only allow placement inside the canvas
    if (
      p.mouseX < 0 ||
      p.mouseX >= CANVAS_WIDTH ||
      p.mouseY < 0 ||
      p.mouseY >= CANVAS_HEIGHT
    ) {
      return;
    }

    // Snap mouse position to grid
    const gridX = Math.floor(p.mouseX / GRID_SIZE) * GRID_SIZE;
    const gridY = Math.floor(p.mouseY / GRID_SIZE) * GRID_SIZE;

    // Check whether this tile already exists
    const alreadyExists = obstacles.some(
      (obstacle) => obstacle.x === gridX && obstacle.y === gridY,
    );

    if (!alreadyExists) {
      obstacles.push({
        x: gridX,
        y: gridY,
      });

      console.log("Mouse:", p.mouseX, p.mouseY);
      console.log("Placing obstacle!");
    }
  }

  // events
  p.mousePressed = () => {
    if (p.mouseButton.left) {
      placeObstacle();
    }
  };

  p.mouseDragged = () => {
    if (p.mouseButton.left) {
      placeObstacle();
    }
  };
};

new p5(sketch);
