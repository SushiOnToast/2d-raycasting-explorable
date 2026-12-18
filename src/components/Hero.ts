
import p5 from "p5";
import { createWorld, rebuildWorldEdges } from "../playground/world";
import { heroTiles } from "../data/heroData";
import { calculateVisibilityPolygon } from "../playground/raycaster/optimised/raycaster";
import type { Point } from "../playground/types";

export function mountHero() {
  const GRID_SIZE = 20;
  const LIGHT_RADIUS = 18;

  const sketch = (p: p5) => {
    const world = createWorld(
      true,
      GRID_SIZE,
      p.windowWidth,
      p.windowHeight,
      heroTiles,
    );

    const lightPosition: Point = {
      x: p.windowWidth * 0.95,
      y: p.windowHeight * 0.15,
    };

    let draggingLight = false;

    p.setup = () => {
      const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
      canvas.parent("hero-container");

      p.frameRate(60);
    };

    function drawVisibility(hits: { angle: number; point: Point }[]) {
      if (hits.length < 3) return;

      p.noStroke();
      p.fill("#ffff00");

      p.beginShape();

      for (const hit of hits) {
        p.vertex(hit.point.x, hit.point.y);
      }

      p.endShape(p.CLOSE);
    }

    function drawLightSource() {
      p.noStroke();

      p.fill(255, 235, 150);
      p.circle(lightPosition.x, lightPosition.y, 12);

      p.fill(255, 220, 80, 100);
      p.circle(lightPosition.x, lightPosition.y, 22);
    }

    function drawWalls() {
      p.stroke("#ffffff");
      p.strokeWeight(3);

      for (const edge of world.edges) {
        p.line(edge.start.x, edge.start.y, edge.end.x, edge.end.y);
      }
    }

    p.draw = () => {
      p.background("#000000");

      const visibilityHits = calculateVisibilityPolygon(
        lightPosition,
        world.edges,
      );

      drawVisibility(visibilityHits);
      drawWalls();
      drawLightSource();
    };

    p.mousePressed = () => {
      const distance = p.dist(
        p.mouseX,
        p.mouseY,
        lightPosition.x,
        lightPosition.y,
      );

      if (distance <= LIGHT_RADIUS) {
        draggingLight = true;
      }

      return false;
    };

    p.mouseDragged = () => {
      if (draggingLight) {
        lightPosition.x = p.constrain(p.mouseX, 0, p.width);
        lightPosition.y = p.constrain(p.mouseY, 0, p.height);
      }

      return false;
    };

    p.mouseReleased = () => {
      draggingLight = false;
      return false;
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);

      rebuildWorldEdges(world, GRID_SIZE, p.width, p.height);

      lightPosition.x = p.width * 0.9;
      lightPosition.y = p.height * 0.15;
    };
  };

  return new p5(sketch);
}
