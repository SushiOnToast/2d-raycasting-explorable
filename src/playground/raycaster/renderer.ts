import type { Point } from "../types";
import type p5 from "p5";
import type { RayHit } from "./optimised/raycaster";

export function drawVisibilityPolygon(
  p: p5,
  hits: RayHit[],
): void {
  if (hits.length < 3) return;

  p.noStroke();
  p.fill("#ffff00");
  p.beginShape();

  for (const hit of hits) {
    p.vertex(hit.point.x, hit.point.y);
  }

  p.endShape(p.CLOSE);
}

export function drawRays(
  p: p5,
  hits: RayHit[],
  origin: Point,
): void {
  p.stroke("#ff0000");
  p.fill("#ff0000");
  p.strokeWeight(1);

  for (const hit of hits) {
    p.line(
      origin.x,
      origin.y,
      hit.point.x,
      hit.point.y,
    );
    p.circle(hit.point.x, hit.point.y, 7)
  }
}
