import p5 from "p5";
import { CANVAS_HEIGHT, CANVAS_WIDTH, GRID_SIZE } from "../playground/settings";

import { createWorld } from "../playground/world";
import { addTile, removeTile } from "../playground/editor";
import type { Edge } from "../playground/types";
import { calculateVisibilityPolygon } from "../playground/raycaster/optimised/raycaster";
import { calculateVisibilityPolygon as calculateOriginalVisibilityPolygon } from "../playground/raycaster/original/raycaster";
import {
  drawRays,
  drawVisibilityPolygon,
} from "../playground/raycaster/renderer";

export function mountDemo() {
  let showRays = false;
  let showVisibilityPolygon = true;
  let optimised = false;

  const versionButton = document.querySelector<HTMLButtonElement>("#toggle-version")!;
  const raysButton = document.querySelector<HTMLButtonElement>("#toggle-rays")!;
  const polygonButton =
    document.querySelector<HTMLButtonElement>("#toggle-polygon")!;

  raysButton.addEventListener("click", () => {
    showRays = !showRays;
    raysButton.textContent = showRays ? "Hide rays" : "Show rays";
  });

  versionButton.addEventListener("click", () => {
    optimised = !optimised;
    versionButton.textContent = optimised
      ? "Use Original Version"
      : "Use Optimised Version";
  });

  polygonButton.addEventListener("click", () => {
    showVisibilityPolygon = !showVisibilityPolygon;
    polygonButton.textContent = showVisibilityPolygon
      ? "Hide visibility polygon"
      : "Show visibility polygon";
  });

  const sketch = (p: p5) => {
    const world = createWorld();

    let solidMode = false;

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
        p.line(edge.start.x, edge.start.y, edge.end.x, edge.end.y);
      }
    }

    function drawWorld() {
      drawTiles();
      drawEdges(world.edges);
    }

    function drawRaycasting() {
      const mousePos = { x: p.mouseX, y: p.mouseY };

      const visibilityHits = optimised
        ? calculateVisibilityPolygon(mousePos, world.edges)
        : calculateOriginalVisibilityPolygon(mousePos, world.edges);

      if (showVisibilityPolygon) {
        drawVisibilityPolygon(p, visibilityHits);
      }

      if (showRays) {
        drawRays(p, visibilityHits, mousePos);
      }
    }

    p.draw = () => {
      p.background("#000000");

      if (!solidMode) {
        drawWorld();
        drawRaycasting();
      } else {
        drawRaycasting();
        drawWorld();
      }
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
        solidMode = !solidMode;
        return false;
      }
    };
  };

  return new p5(sketch);
}
