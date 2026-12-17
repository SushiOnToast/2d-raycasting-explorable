import type { World, Tile } from "./types";
import { getAllRelevantEdges } from "./edgeManagement";

export function createWorld(): World {
  const tiles: Tile[] = [
    { x: 150, y: 150 },
    { x: 200, y: 150 },
    { x: 250, y: 150 },

    { x: 400, y: 250 },
    { x: 400, y: 300 },
    { x: 400, y: 350 },
  ];

  return {
    tiles,
    edges: getAllRelevantEdges(tiles),
  };
}

export function rebuildWorldEdges(world: World): void {
  world.edges = getAllRelevantEdges(world.tiles);
}
