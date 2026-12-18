import type { World, Tile } from "./types";
import {
  GRID_SIZE,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
} from "./settings";
import { rebuildWorldEdges } from "./world";

function getGridPosition(
  mouseX: number,
  mouseY: number,
  gridSize: number,
) {
  return {
    x: Math.floor(mouseX / gridSize) * gridSize,
    y: Math.floor(mouseY / gridSize) * gridSize,
  };
}

function isInsideCanvas(
  mouseX: number,
  mouseY: number,
  canvasWidth: number,
  canvasHeight: number,
): boolean {
  return (
    mouseX >= 0 &&
    mouseX < canvasWidth &&
    mouseY >= 0 &&
    mouseY < canvasHeight
  );
}

export function addTile(
  world: World,
  mouseX: number,
  mouseY: number,
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): void {
  if (!isInsideCanvas(mouseX, mouseY, canvasWidth, canvasHeight)) return;

  const { x, y } = getGridPosition(mouseX, mouseY, gridSize);

  const alreadyExists = world.tiles.some(
    (tile) => tile.x === x && tile.y === y,
  );

  if (alreadyExists) return;

  world.tiles.push({ x, y });
  rebuildWorldEdges(world, gridSize, canvasWidth, canvasHeight);
}

export function removeTile(
  world: World,
  mouseX: number,
  mouseY: number,
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): void {
  if (!isInsideCanvas(mouseX, mouseY, canvasWidth, canvasHeight)) return;

  const { x, y } = getGridPosition(mouseX, mouseY, gridSize);

  const originalLength = world.tiles.length;

  world.tiles = world.tiles.filter(
    (tile) => tile.x !== x || tile.y !== y,
  );

  if (world.tiles.length !== originalLength) {
    rebuildWorldEdges(world, gridSize, canvasWidth, canvasHeight);
  }
}

export function resetWorld(
  world: World,
  starterTiles: Tile[],
  gridSize: number = GRID_SIZE,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT,
): void {
  world.tiles = starterTiles.map((tile) => ({ ...tile }));
  rebuildWorldEdges(world, gridSize, canvasWidth, canvasHeight);
}