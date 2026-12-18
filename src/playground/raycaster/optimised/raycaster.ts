import type { Edge, Point } from "../../types";

export type RayHit = {
  angle: number;
  point: Point;
};

// 2D cross product
function crossProduct(a: Point, b: Point): number {
  return a.x * b.y - a.y * b.x;
}

// find where ray intersects a line
function getRayIntersection(
  origin: Point,
  rayDir: Point,
  edge: Edge,
): Point | null {
  const lineDir: Point = {
    x: edge.end.x - edge.start.x,
    y: edge.end.y - edge.start.y,
  };

  const startToOrigin: Point = {
    x: edge.start.x - origin.x,
    y: edge.start.y - origin.y,
  };

  // cross of direction vectors
  const cross = crossProduct(rayDir, lineDir);

  // check if lines are parallel, means the ray does not intersect
  if (Math.abs(cross) < 0.0000001) {
    return null;
  }

  // how far along the ray the hit occurs
  const rayDistance = crossProduct(startToOrigin, lineDir) / cross;
  // how far along the line the hit accours (this should be a float)
  const segmentPosition = crossProduct(startToOrigin, rayDir) / cross;

  // we want intersection to be in front of player so we skip negative distances and anything outside of edge
  if (rayDistance < 0 || segmentPosition < 0 || segmentPosition > 1) {
    return null;
  }

  return {
    x: origin.x + rayDir.x * rayDistance,
    y: origin.y + rayDir.y * rayDistance,
  };
}

// cast ray and find closest intersection
function castRay(
  origin: Point,
  angle: number,
  edges: Edge[],
): Point | null {
  const direction: Point = {
    x: Math.cos(angle),
    y: Math.sin(angle),
  };

  let closestPoint: Point | null = null;
  let closestDistance = Infinity;

  for (const edge of edges) {
    const intersection = getRayIntersection(
      origin,
      direction,
      edge,
    );

    if (!intersection) continue;

    const dx = intersection.x - origin.x;
    const dy = intersection.y - origin.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestPoint = intersection;
    }
  }

  return closestPoint;
}

// get all the corners of the tiles (or wall endpoints) to send rays to
function getUniqueEndpoints(edges: Edge[]): Point[] {
  const endpoints = new Map<string, Point>();

  for (const edge of edges) {
    for (const point of [edge.start, edge.end]) {
      const key = `${point.x},${point.y}`;
      endpoints.set(key, point);
    }
  }

  return Array.from(endpoints.values());
}

// we want to return the points that will make the visibility polygon
export function calculateVisibilityPolygon(
  origin: Point,
  edges: Edge[],
): RayHit[] {
  const endpoints = getUniqueEndpoints(edges);

  const angleOffset = 0.0001;
  const hits: RayHit[] = [];

  for (const endpoint of endpoints) {
    const angle = Math.atan2(
      endpoint.y - origin.y,
      endpoint.x - origin.x,
    );

    // Cast slightly to either side of each endpoint,
    // as well as directly towards it.
    for (const offset of [
      -angleOffset,
      0,
      angleOffset,
    ]) {
      const rayAngle = angle + offset;
      const hitPoint = castRay(origin, rayAngle, edges);

      if (hitPoint) {
        hits.push({
          angle: rayAngle,
          point: hitPoint,
        });
      }
    }
  }

  // sort the hit points by angle so we draw the polygon correctly
  hits.sort((a, b) => a.angle - b.angle);

  return hits;
}
