import type { Direction } from "../event/types";
import { Heap, setOrder } from "./pathOrder";
import { tileMovement, type MovementProperties } from "../data/blockedTiles";

/** The parts of a Tiled JSON map that we read ourselves. Phaser reads the tiles. */
export interface TiledMap {
  width: number;
  height: number;
  tilewidth: number;
  tilesets: { name: string; firstgid: number; image?: string }[];
  layers: TiledLayer[];
  properties?: { name: string; value: unknown }[];
}

/** The file name of a tileset's image. Tiled writes a path from where the map was exported. */
export function tilesetImage({ name, image }: TiledMap["tilesets"][number]): string {
  const file = image?.split("/").pop();
  if (!file) throw new Error(`the tileset "${name}" names no image`);
  return file;
}

interface TiledLayer {
  type: string;
  name: string;
  visible?: boolean;
  data?: number[];
  objects?: TiledObject[];
}

interface TiledObject {
  name?: string;
  type?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  polyline?: Tile[];
  properties?: { name: string; value: unknown }[];
}

export interface Tile {
  x: number;
  y: number;
}

/** What a tile says about movement. A tile without a region is open on all sides. */
interface Region {
  /** The sides from which a character can enter. None: the tile is solid. */
  enterFrom: Direction[];
  /** The only ways out, if there are any here or in `endure`. */
  exitFrom: Direction[];
  /** The tile carries a character on: in this direction, or straight on if there are more. */
  endure: Direction[];
  /** The name of an obstacle that an event can open. */
  key?: string;
}

export interface Collision {
  width: number;
  height: number;
  /** By "x,y". */
  regions: Map<string, Region>;
  /** Thin walls, as "x,y,dir" for each step that they block. */
  walls: Set<string>;
  /** The water tiles, by "x,y". */
  water: Set<string>;
  /** The water tiles that only the water closes. A bank with rules of its own is not one of them. */
  surfable: Set<string>;
  /** The player swims, or may start to. As upstream, characters can then go into the water too. */
  isWaterOpen: boolean;
}

/** When more than one arrow key is held, the last of these wins, as upstream. */
export const DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

export const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const SOLID: Region = { enterFrom: [], exitFrom: [], endure: [] };

/** Tiled keeps the flip flags of a tile in the top bits of its ID. */
const TILE_ID_MASK = 0x1fffffff;

export function neighbor({ x, y }: Tile, dir: Direction): Tile {
  switch (dir) {
    case "up":
      return { x, y: y - 1 };
    case "down":
      return { x, y: y + 1 };
    case "left":
      return { x: x - 1, y };
    case "right":
      return { x: x + 1, y };
  }
}

const keyOf = ({ x, y }: Tile) => `${x},${y}`;

/** Same as upstream's `load_collision_data` and `get_collision_map`. */
export function buildCollision(map: TiledMap): Collision {
  const regions = new Map<string, Region>();
  const surfable = new Set<string>();
  const walls = new Set<string>();
  const water = new Set<string>();

  for (const layer of map.layers) {
    if (layer.type !== "tilelayer" || layer.visible === false) continue;
    layer.data?.forEach((id, i) => {
      const props = movementOf(map, id & TILE_ID_MASK);
      if (!props) return;
      const key = keyOf({ x: i % map.width, y: Math.floor(i / map.width) });
      const region = toRegion(props);
      if (region) regions.set(key, region);
      if (props.surfable !== undefined) water.add(key);
      if (props.surfable !== undefined && Number(props.surfable) === 0) surfable.add(key);
    });
  }

  // Map objects come after the tiles, so they win.
  for (const layer of map.layers) {
    for (const object of layer.objects ?? []) {
      if (!(object.type || layer.name).toLowerCase().startsWith("collision")) continue;
      if (object.polyline) {
        for (const wall of wallSteps(object, object.polyline, map.tilewidth)) walls.add(wall);
        continue;
      }
      const props = Object.fromEntries(
        (object.properties ?? []).map(({ name, value }) => [name, String(value)]),
      );
      const region = toRegion(props) ?? SOLID;
      for (const tile of tilesInside(object, map.tilewidth)) regions.set(keyOf(tile), region);
    }
  }

  for (const key of regions.keys()) surfable.delete(key);
  const { width, height } = map;
  return { width, height, regions, walls, water, surfable, isWaterOpen: false };
}

function movementOf(map: TiledMap, id: number): MovementProperties | undefined {
  if (id === 0) return undefined;
  const tileset = map.tilesets.filter((set) => set.firstgid <= id).pop();
  return tileset && tileMovement[tileset.name]?.[id - tileset.firstgid];
}

/** Undefined when the properties say nothing about movement. */
function toRegion(props: MovementProperties): Region | undefined {
  const { enter_from, exit_from, endure, key } = props;
  if ([enter_from, exit_from, endure, key].every((value) => value === undefined)) return undefined;
  if (key === "slide") return { enterFrom: DIRECTIONS, exitFrom: DIRECTIONS, endure: DIRECTIONS };
  const exitFrom = toDirections(exit_from);
  const enterFrom = toDirections(enter_from);
  return {
    enterFrom:
      enterFrom.length === 0 && exitFrom.length > 0
        ? DIRECTIONS.filter((dir) => !exitFrom.includes(dir))
        : enterFrom,
    exitFrom,
    endure: toDirections(endure),
    ...(key ? { key } : {}),
  };
}

/** Open the closed tiles that have this name. */
export function openObstacle(collision: Collision, name: string): void {
  for (const region of collision.regions.values()) {
    if (region.key !== name) continue;
    region.enterFrom = region.exitFrom = DIRECTIONS;
    region.endure = [];
  }
}

function toDirections(text = ""): Direction[] {
  const names = text.split(",").map((name) => name.trim());
  return DIRECTIONS.filter((dir) => names.includes(dir));
}

function tilesInside({ x, y, width, height }: TiledObject, tileSize: number): Tile[] {
  const [left, top, right, bottom] = [x, y, x + width, y + height].map((v) =>
    Math.round(v / tileSize),
  );
  const tiles: Tile[] = [];
  for (let ty = top; ty < bottom; ty++) {
    for (let tx = left; tx < right; tx++) tiles.push({ x: tx, y: ty });
  }
  return tiles;
}

/** The steps across an open line, from both sides. */
function wallSteps(origin: Tile, line: Tile[], tileSize: number): string[] {
  const corners = line.map(({ x, y }) => ({
    x: Math.round((origin.x + x) / tileSize),
    y: Math.round((origin.y + y) / tileSize),
  }));
  return corners.slice(1).flatMap((to, i) => {
    const from = corners[i];
    const steps: string[] = [];
    if (from.x === to.x) {
      for (let y = Math.min(from.y, to.y); y < Math.max(from.y, to.y); y++) {
        steps.push(`${from.x},${y},left`, `${from.x - 1},${y},right`);
      }
    } else if (from.y === to.y) {
      for (let x = Math.min(from.x, to.x); x < Math.max(from.x, to.x); x++) {
        steps.push(`${x},${from.y},up`, `${x},${from.y - 1},down`);
      }
    } else {
      throw new Error(`a collision line at ${origin.x},${origin.y} is not horizontal or vertical`);
    }
    return steps;
  });
}

/** The rule for each step in the game. Same as upstream's `is_tile_traversable_from`. */
export function canStep(
  collision: Collision,
  from: Tile,
  dir: Direction,
  isOccupied: (tile: Tile) => boolean = () => false,
): boolean {
  const here = collision.regions.get(keyOf(from));
  if (here) {
    const exits = [...here.exitFrom, ...(here.endure.length > 1 ? [dir] : here.endure)];
    if (exits.length > 0 && !exits.includes(dir)) return false;
  }
  const to = neighbor(from, dir);
  if (to.x < 0 || to.y < 0 || to.x >= collision.width || to.y >= collision.height) return false;
  if (collision.walls.has(`${keyOf(from)},${dir}`) || isOccupied(to)) return false;
  if (!collision.isWaterOpen && collision.surfable.has(keyOf(to))) return false;
  return collision.regions.get(keyOf(to))?.enterFrom.includes(OPPOSITE[dir]) ?? true;
}

/** False for a tile that no character can come onto from any side. */
export function isOpenTile({ regions, surfable, isWaterOpen }: Collision, tile: Tile): boolean {
  const key = keyOf(tile);
  return (isWaterOpen || !surfable.has(key)) && regions.get(key)?.enterFrom.length !== 0;
}

export const isSwimmable = ({ surfable }: Collision, tile: Tile): boolean =>
  surfable.has(keyOf(tile));

/** Can a character on land step into the water here, if it is open? Not from beside a bridge or a wall. */
export function canEnterWater(
  collision: Collision,
  from: Tile,
  dir: Direction,
  isOccupied?: (tile: Tile) => boolean,
): boolean {
  if (isSwimmable(collision, from) || !isSwimmable(collision, neighbor(from, dir))) return false;
  return canStep({ ...collision, isWaterOpen: true }, from, dir, isOccupied);
}

/** Where a tile such as a ledge carries a character that comes onto it. */
export function carriedDirection(
  collision: Collision,
  tile: Tile,
  facing: Direction,
): Direction | undefined {
  const endure = collision.regions.get(keyOf(tile))?.endure ?? [];
  return endure.length > 1 ? facing : endure[0];
}

interface PathNode {
  tile: Tile;
  steps: Direction[];
  /** The steps so far and at least so many to go. */
  estimate: number;
}

/** The steps of a shortest path, or undefined if there is none. The same one as upstream's Pathfinder. */
export function findPath(
  collision: Collision,
  from: Tile,
  to: Tile,
  isOccupied?: (tile: Tile) => boolean,
): Direction[] | undefined {
  const node = (tile: Tile, steps: Direction[]): PathNode => {
    const toGo = Math.abs(tile.x - to.x) + Math.abs(tile.y - to.y);
    return { tile, steps, estimate: steps.length + toGo };
  };
  const open = new Heap<PathNode>(
    (a, b) =>
      a.estimate < b.estimate || (a.estimate === b.estimate && a.steps.length < b.steps.length),
  );
  const known = new Set<string>();
  open.push(node(from, []));
  for (let here = open.pop(); here; here = open.pop()) {
    const { tile, steps } = here;
    if (tile.x === to.x && tile.y === to.y) return steps;
    const exits = DIRECTIONS.map((dir) => ({ dir, tile: neighbor(tile, dir) })).filter(
      (exit) => !known.has(keyOf(exit.tile)) && canStep(collision, tile, exit.dir, isOccupied),
    );
    for (const exit of setOrder(exits)) {
      // Upstream drops the start only here, and that can change the order of the others.
      if (exit.tile.x === from.x && exit.tile.y === from.y) continue;
      known.add(keyOf(exit.tile));
      open.push(node(exit.tile, [...steps, exit.dir]));
    }
  }
  return undefined;
}
