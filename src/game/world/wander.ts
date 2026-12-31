import type { Direction } from "../event/types";
import { DIRECTIONS, canStep, isSwimmable, neighbor, type Tile } from "./collision";
import { beginWalk, isOccupiedBy, landingTile, restTile } from "./walker";
import type { Surroundings, Walker } from "./walker";

/** Makes a character take a step in a random direction, again and again. */
export interface Wander {
  /** Seconds from one step to the next. */
  every: number;
  /** Seconds until the next step. */
  wait: number;
  /** The character stays in here, both corners included. */
  box?: { from: Tile; to: Tile };
}

/** For QA scripts. `suppress` keeps every character where it is. */
export const wanderDebugFlags = { suppress: false };

export const newWander = (every = 1, box?: Wander["box"]): Wander => ({ every, wait: 0, box });

export interface WanderRules {
  /** A dialog holds everyone in place. */
  isPaused: boolean;
  /** Upstream lets characters stand on doors. Ours keep off them. */
  isDoor: (tile: Tile) => boolean;
  random?: () => number;
}

/** Call each frame, for each character. */
export function updateWander(
  world: Surroundings,
  walker: Walker & { wander?: Wander },
  player: Walker,
  seconds: number,
  { isPaused, isDoor, random = Math.random }: WanderRules,
): void {
  const { wander } = walker;
  if (!wander || wanderDebugFlags.suppress) return;
  wander.wait -= seconds;
  if (wander.wait > 0) return;
  // As upstream: a character that cannot leave now waits for a full turn.
  wander.wait = wander.every;
  if (walker.step || walker.walk || isPaused || isLookingAt(player, walker)) return;

  const others = world.walkers.filter((other) => other !== walker);
  const from = restTile(walker);
  // Upstream lets them in and out of water that is open for the player. When it shuts, they could not go back.
  const isSwimmer = isSwimmable(world.collision, from);
  const mayStandOn = (tile: Tile) =>
    !isDoor(tile) && isInside(tile, wander.box) && isSwimmable(world.collision, tile) === isSwimmer;
  const ways = DIRECTIONS.filter((dir) => {
    if (!canStep(world.collision, from, dir, isOccupiedBy(others))) return false;
    const next = neighbor(from, dir);
    return mayStandOn(next) && mayStandOn(landingTile(world.collision, next, dir));
  });
  const dir: Direction | undefined = ways[Math.floor(random() * ways.length)];
  if (dir) beginWalk(world, walker, { type: "to", goal: neighbor(from, dir) });
}

function isLookingAt(player: Walker, { tileX, tileY }: Walker): boolean {
  const ahead = neighbor({ x: player.tileX, y: player.tileY }, player.facing);
  return ahead.x === tileX && ahead.y === tileY;
}

function isInside({ x, y }: Tile, box: Wander["box"]): boolean {
  if (!box) return true;
  return x >= box.from.x && x <= box.to.x && y >= box.from.y && y <= box.to.y;
}
