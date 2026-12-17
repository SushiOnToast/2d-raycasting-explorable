import p5 from "p5";
import "./style.css";
import { CANVAS_HEIGHT, CANVAS_WIDTH, GRID_SIZE } from "./playground/settings";

import { createWorld } from "./playground/world";
import { addTile, removeTile } from "./playground/editor";
import type { Edge } from "./playground/types";


const sketch = (p: p5) => {
  const world = createWorld();
  var solidMode = false;

  p.setup = () => {
    const canvas = p.createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    canvas.parent("canvas-container");

    p.frameRate(60);
  };

  function drawTiles() {
    p.noStroke();
    p.fill(solidMode ? "red" : "black");

    for (const tile of world.tiles) {
      p.rect(tile.x, tile.y, GRID_SIZE, GRID_SIZE);
    }
  }

  function drawEdges(edges: Edge[]) {
    p.stroke("white");
    p.strokeWeight(3);

    for (const edge of edges) {
      p.line(
        edge.start.x,
        edge.start.y,
        edge.end.x,
        edge.end.y,
      );
    }
  }


  p.draw = () => {
    p.background("#000000");

    drawTiles();
    drawEdges(world.edges);
  };

  p.mousePressed = () => {
    if (p.mouseButton.left) {
      addTile(world, p.mouseX, p.mouseY);
    }

    if (p.mouseButton.right) {
      removeTile(world, p.mouseX, p.mouseY);
    }

    return false;
  };

  p.mouseDragged = () => {
    if (p.mouseButton.left) {
      addTile(world, p.mouseX, p.mouseY);
    }

    if (p.mouseButton.right) {
      removeTile(world, p.mouseX, p.mouseY);
    }

    return false;
  };

  p.keyPressed = () => {
    if (p.key === " ") {
      solidMode = !solidMode
      return false; // preventing any default behaviour
    }
  }
};

new p5(sketch);
