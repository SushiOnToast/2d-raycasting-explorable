import type { World, Tile } from "./types";
import { GRID_SIZE, CANVAS_HEIGHT, CANVAS_WIDTH } from "./settings";
import { rebuildWorldEdges } from "./world";

function getGridPosition(mouseX: number, mouseY: number) {
  return {
    x: Math.floor(mouseX / GRID_SIZE) * GRID_SIZE,
    y: Math.floor(mouseY / GRID_SIZE) * GRID_SIZE,
  };
}

function isInsideCanvas(mouseX: number, mouseY: number): boolean {
  return (
    mouseX >= 0 &&
    mouseX < CANVAS_WIDTH &&
    mouseY >= 0 &&
    mouseY < CANVAS_HEIGHT
  );
}

export function addTile(
  world: World,
  mouseX: number,
  mouseY: number,
): void {
  if (!isInsideCanvas(mouseX, mouseY)) return;

  const { x, y } = getGridPosition(mouseX, mouseY);

  const alreadyExists = world.tiles.some(
    (tile) => tile.x === x && tile.y === y,
  );

  if (alreadyExists) return;

  world.tiles.push({ x, y });
  rebuildWorldEdges(world);
}

export function removeTile(
  world: World,
  mouseX: number,
  mouseY: number,
): void {
  if (!isInsideCanvas(mouseX, mouseY)) return;

  const { x, y } = getGridPosition(mouseX, mouseY);

  const originalLength = world.tiles.length;

  world.tiles = world.tiles.filter(
    (tile) => tile.x !== x || tile.y !== y,
  );

  if (world.tiles.length !== originalLength) {
    rebuildWorldEdges(world);
  }
}

export function resetWorld(world: World, starterTiles: Tile[]): void {
  world.tiles = starterTiles.map((tile) => ({ ...tile }));
  rebuildWorldEdges(world);
}