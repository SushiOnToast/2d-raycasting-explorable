import type { Point, Edge } from "../../types";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "../../settings";

export type RayHit = {
    angle: number;
    point: Point;
}

const RAY_ANGLE_INTERVAL = Math.PI / 180  // separation of the rays around the origin
const RAY_STEP_SIZE = 2 // step intervals to check for collision
const COLLISION_TOLERANCE = RAY_STEP_SIZE / 2; // sample has hit a wall if it is within this distance

function getPointToSegmentDistance(
  point: Point,
  edge: Edge,
): number {
  const edgeX = edge.end.x - edge.start.x;
  const edgeY = edge.end.y - edge.start.y;

  const pointX = point.x - edge.start.x;
  const pointY = point.y - edge.start.y;

  const edgeLengthSquared = edgeX * edgeX + edgeY * edgeY;

  // Avoid division by zero for an edge with identical endpoints.
  if (edgeLengthSquared === 0) {
    return Math.hypot(pointX, pointY);
  }

  // Project the point onto the edge, and get how far long the edge the projected point lies
  let projection =
    (pointX * edgeX + pointY * edgeY) / edgeLengthSquared;

  // Keep the projection within the wall segment.
  projection = Math.max(0, Math.min(1, projection));

  const closestPoint: Point = {
    x: edge.start.x + projection * edgeX,
    y: edge.start.y + projection * edgeY,
  };

  return Math.hypot(
    point.x - closestPoint.x,
    point.y - closestPoint.y,
  );
}

// check whether point has collided with wall
function hasCollided(point: Point, edges: Edge[]): boolean {
  for (const edge of edges) {
    const distance = getPointToSegmentDistance(point, edge);

    if (distance <= COLLISION_TOLERANCE) {
      return true;
    }
  }

  return false;
}

// cast ray and check along intervals to see where it collidess
function castRay(
  origin: Point,
  angle: number,
  edges: Edge[],
): Point {
  const direction: Point = {
    x: Math.cos(angle),
    y: Math.sin(angle),
  };

  const maxDistance = Math.hypot(CANVAS_WIDTH, CANVAS_HEIGHT);

  for (
    let distance = RAY_STEP_SIZE;
    distance <= maxDistance;
    distance += RAY_STEP_SIZE
  ) {
    const samplePoint: Point = {
      x: origin.x + direction.x * distance,
      y: origin.y + direction.y * distance,
    };

    if (hasCollided(samplePoint, edges)) {
      return samplePoint;
    }
  }

  // Fallback in case the ray doesn't hit an edge.
  return {
    x: origin.x + direction.x * maxDistance,
    y: origin.y + direction.y * maxDistance,
  };
}

// cast rays in angle intervals around player
export function calculateVisibilityPolygon(
  origin: Point,
  edges: Edge[],
): RayHit[] {
  const hits: RayHit[] = [];

  for (
    let angle = 0;
    angle < Math.PI * 2;
    angle += RAY_ANGLE_INTERVAL
  ) {
    const hitPoint = castRay(origin, angle, edges);

    hits.push({
      angle,
      point: hitPoint,
    });
  }

  return hits;
}
