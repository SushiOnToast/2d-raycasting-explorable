
import type { Edge, Point, Tile } from "./types";
import { GRID_SIZE, CANVAS_HEIGHT, CANVAS_WIDTH } from "./settings";

export function getTileEdges(
  tile: Tile,
  gridSize: number = GRID_SIZE,
): Edge[] {
  const { x, y } = tile;
  const size = gridSize;

  const topLeft: Point = { x, y };
  const topRight: Point = { x: x + size, y };
  const bottomRight: Point = { x: x + size, y: y + size };
  const bottomLeft: Point = { x, y: y + size };

  return [
    { start: topLeft, end: topRight },
    { start: topRight, end: bottomRight },
    { start: bottomRight, end: bottomLeft },
    { start: bottomLeft, end: topLeft },
  ];
}

// We make edge {point1, point2} the same as edge {point2, point1}.
function normaliseEdge(edge: Edge): string {
  const points = [edge.start, edge.end]
    .map((point) => [
      Math.round(point.x),
      Math.round(point.y),
    ])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  return JSON.stringify(points);
}

export function getAdjacentTiles(
  tile: Tile,
  tiles: Tile[],
  gridSize: number = GRID_SIZE,
): Tile[] {
  return tiles.filter((other) => {
    if (tile.x === other.x && tile.y === other.y) return false;

    return (
      (tile.x === other.x &&
        Math.abs(tile.y - other.y) === gridSize) ||
      (tile.y === other.y &&
        Math.abs(tile.x - other.x) === gridSize)
    );
  });
}

export function getRelevantEdges(
  tile: Tile,
  tiles: Tile[],
  gridSize: number = GRID_SIZE,
): Edge[] {
  const allEdges = getTileEdges(tile, gridSize);
  const adjacentTiles = getAdjacentTiles(tile, tiles, gridSize);

  return allEdges.filter((edge) => {
    const normalised = normaliseEdge(edge);

    for (const adjacent of adjacentTiles) {
      const adjacentEdges = getTileEdges(adjacent, gridSize);

      const isShared = adjacentEdges.some(
        (adjacentEdge) =>
          normaliseEdge(adjacentEdge) === normalised,
      );

      if (isShared) return false;
    }

    return true;
  });
}

export function deduplicateEdges(edges: Edge[]): Edge[] {
  const seen = new Set<string>();
  const uniqueEdges: Edge[] = [];

  for (const edge of edges) {
    const normalized = normaliseEdge(edge);

    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueEdges.push(edge);
    }
  }

  return uniqueEdges;
}

export function mergeEdges(
  edges: Edge[],
  gridSize: number = GRID_SIZE,
): Edge[] {
  const horizontalLines = new Map<number, [number, number][]>();
  const verticalLines = new Map<number, [number, number][]>();

  function snap(point: Point): Point {
    return {
      x: Math.floor(point.x / gridSize) * gridSize,
      y: Math.floor(point.y / gridSize) * gridSize,
    };
  }

  for (const edge of edges) {
    const p1 = snap(edge.start);
    const p2 = snap(edge.end);

    if (p1.y === p2.y) {
      const segments = horizontalLines.get(p1.y) ?? [];

      segments.push([
        Math.min(p1.x, p2.x),
        Math.max(p1.x, p2.x),
      ]);

      horizontalLines.set(p1.y, segments);
    } else if (p1.x === p2.x) {
      const segments = verticalLines.get(p1.x) ?? [];

      segments.push([
        Math.min(p1.y, p2.y),
        Math.max(p1.y, p2.y),
      ]);

      verticalLines.set(p1.x, segments);
    }
  }

  function mergeLineSegments(
    segments: [number, number][],
  ): [number, number][] {
    if (segments.length === 0) return [];

    segments.sort((a, b) => a[0] - b[0]);

    const merged: [number, number][] = [];

    let [currentStart, currentEnd] = segments[0];

    for (const [start, end] of segments.slice(1)) {
      if (start <= currentEnd) {
        currentEnd = Math.max(currentEnd, end);
      } else {
        merged.push([currentStart, currentEnd]);
        currentStart = start;
        currentEnd = end;
      }
    }

    merged.push([currentStart, currentEnd]);

    return merged;
  }

  const mergedEdges: Edge[] = [];

  for (const [y, segments] of horizontalLines) {
    for (const [x1, x2] of mergeLineSegments(segments)) {
      mergedEdges.push({
        start: { x: x1, y },
        end: { x: x2, y },
      });
    }
  }

  for (const [x, segments] of verticalLines) {
    for (const [y1, y2] of mergeLineSegments(segments)) {
      mergedEdges.push({
        start: { x, y: y1 },
        end: { x, y: y2 },
      });
    }
  }

  return mergedEdges;
}

// Generate the four edges of the canvas boundary.
function getScreenEdges(
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): Edge[] {
  const topLeft = { x: 0, y: 0 };
  const topRight = { x: canvasWidth, y: 0 };
  const bottomRight = { x: canvasWidth, y: canvasHeight };
  const bottomLeft = { x: 0, y: canvasHeight };

  return [
    { start: topLeft, end: topRight },
    { start: topRight, end: bottomRight },
    { start: bottomRight, end: bottomLeft },
    { start: bottomLeft, end: topLeft },
  ];
}

// Generate all exposed obstacle edges and screen boundaries.
export function getAllRelevantEdges(
  tiles: Tile[],
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): Edge[] {
  let edges: Edge[] = [];

  for (const tile of tiles) {
    edges.push(...getRelevantEdges(tile, tiles, gridSize));
  }

  edges.push(...getScreenEdges(canvasWidth, canvasHeight));

  edges = deduplicateEdges(edges);
  edges = mergeEdges(edges, gridSize);

  return edges;
}