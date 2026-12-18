import type { World, Tile } from "./types";
import { getAllRelevantEdges } from "./edgeManagement";
import {
  GRID_SIZE,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from "./settings";

export function createWorld(
  empty: boolean = false,
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
  initialTiles?: Tile[],
): World {
  let tiles: Tile[] = [];

  if (initialTiles) {
    tiles = initialTiles.map((tile) => ({ ...tile }));
  } else if (!empty) {
    tiles = [
      { x: 150, y: 150 },
      { x: 200, y: 150 },
      { x: 250, y: 150 },

      { x: 400, y: 250 },
      { x: 400, y: 300 },
      { x: 400, y: 350 },
    ];
  }

  return {
    tiles,
    edges: getAllRelevantEdges(
      tiles,
      gridSize,
      canvasWidth,
      canvasHeight,
    ),
  };
}

export function rebuildWorldEdges(
  world: World,
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): void {
  world.edges = getAllRelevantEdges(
    world.tiles,
    gridSize,
    canvasWidth,
    canvasHeight,
  );
}