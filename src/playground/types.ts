export type Point = {
  x: number;
  y: number;
};

export type Edge = {
  start: Point;
  end: Point;
};

export type Tile = {
  x: number;
  y: number;
};

export type World = {
  tiles: Tile[];
  edges: Edge[];
};