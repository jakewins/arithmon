import type { Direction } from "../event/types";
import {
  canStep,
  carriedDirection,
  findPath,
  neighbor,
  type Collision,
  type Tile,
} from "./collision";

/** Tiles a second, as upstream. */
export const WALK_SPEED = 3.75;
export const RUN_SPEED = 7.35;

/** A move of one tile. It always ends on the next tile. */
export interface Step {
  from: Tile;
  dir: Direction;
  speed: number;
  /** From 0 to 1. */
  progress: number;
}

/** The player or a character of the map. */
export interface Walker {
  /**
   * Upstream's `tile_pos`, which rounds down. On the way right or down this is the old tile until
   * the step ends; on the way left or up it is the new tile from the first frame.
   */
  tileX: number;
  tileY: number;
  facing: Direction;
  step?: Step;
  /** The rest of the path that `walkTowards` found. It is left only if something is in the way. */
  route?: Route;
}

interface Route {
  goal: Tile;
  /** The tile where `steps` go on. */
  from: Tile;
  steps: Direction[];
}

/** What a walker can bump into. `walkers` can include the walker itself. */
export interface Surroundings {
  collision: Collision;
  walkers: Walker[];
}

/** The tile where the walker stands, or comes to a stop. */
export function restTile({ tileX, tileY, step }: Walker): Tile {
  return step ? neighbor(step.from, step.dir) : { x: tileX, y: tileY };
}

/** In tiles, with fractions during a step. */
export function walkerPosition({ tileX, tileY, step }: Walker): Tile {
  if (!step) return { x: tileX, y: tileY };
  const to = neighbor(step.from, step.dir);
  return {
    x: step.from.x + (to.x - step.from.x) * step.progress,
    y: step.from.y + (to.y - step.from.y) * step.progress,
  };
}

/** Put the walker on a tile, without a check. */
export function placeWalker(walker: Walker, { x, y }: Tile): void {
  walker.tileX = x;
  walker.tileY = y;
  walker.step = undefined;
}

/** Turn to `dir` and start a step if the way is free. A blocked walker only turns. */
export function startStep(
  { collision, walkers }: Surroundings,
  walker: Walker,
  dir: Direction,
  speed = WALK_SPEED,
): boolean {
  const from = restTile(walker);
  const others = walkers.filter((other) => other !== walker);
  walker.facing = dir;
  if (!canStep(collision, from, dir, isOccupiedBy(others))) return false;
  if (others.some((other) => isCrossing(other, neighbor(from, dir), dir))) return false;
  walker.step = { from, dir, speed, progress: 0 };
  return true;
}

const isOccupiedBy =
  (others: Walker[]) =>
  ({ x, y }: Tile): boolean =>
    others.some((other) => restTile(other).x === x && restTile(other).y === y);

/** A character on the move next to `tile` has the right of way, unless both go the same way. */
function isCrossing({ tileX, tileY, facing, step }: Walker, tile: Tile, dir: Direction): boolean {
  if (!step || step.speed !== WALK_SPEED || facing === dir) return false;
  const distance = Math.max(Math.abs(tileX - tile.x), Math.abs(tileY - tile.y));
  return distance === 1;
}

/** Continue the step, if there is one. Returns true on the frame that the walker gets to a tile. */
export function advanceStep(world: Surroundings, walker: Walker, seconds: number): boolean {
  const { step } = walker;
  if (!step) return false;
  step.progress += step.speed * seconds;
  if (step.progress < 1) {
    const { x, y } = walkerPosition(walker);
    walker.tileX = Math.floor(x);
    walker.tileY = Math.floor(y);
    return false;
  }
  placeWalker(walker, restTile(walker));
  const carried = carriedDirection(world.collision, restTile(walker), walker.facing);
  if (carried) startStep(world, walker, carried, step.speed);
  return true;
}

export type WalkStatus = "walking" | "arrived" | "no_path";

/** Call each frame. Starts the next step of the shortest path to `goal` when it is time for one. */
export function walkTowards(world: Surroundings, walker: Walker, goal: Tile): WalkStatus {
  if (walker.step) return "walking";
  const from = restTile(walker);
  if (from.x === goal.x && from.y === goal.y) return "arrived";
  const others = world.walkers.filter((other) => other !== walker);
  if (walker.route && isSameTile(walker.route.goal, goal) && isSameTile(walker.route.from, from)) {
    if (followRoute(world, walker, walker.route)) return "walking";
  }
  const steps = findPath(world.collision, from, goal, isOccupiedBy(others));
  if (!steps) return "no_path";
  followRoute(world, walker, { goal, from, steps }); // Or wait for a character that crosses.
  return "walking";
}

function followRoute(world: Surroundings, walker: Walker, route: Route): boolean {
  const [dir, ...steps] = route.steps;
  walker.route = undefined;
  if (!dir || !startStep(world, walker, dir)) return false;
  if (steps.length > 0) {
    walker.route = { goal: route.goal, from: neighbor(route.from, dir), steps };
  }
  return true;
}

const isSameTile = (a: Tile, b: Tile) => a.x === b.x && a.y === b.y;
