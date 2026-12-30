import type { Surroundings, Walker } from "../world/walker";
import { beginWalk, type Walk } from "../world/walker";
import type { EventContext } from "./types";

/** The player or a character of the map, by the name that events use. */
export function findWalker(ctx: EventContext, slug: string): Walker | undefined {
  return slug === "player" ? ctx.player : ctx.npcs.get(slug);
}

/** Start a walk for an event. The scene moves the walker on. False if there is no way. */
export function sendWalker(ctx: EventContext, walker: Walker, walk: Walk): boolean {
  if (!ctx.collision) return false;
  const world: Surroundings = {
    collision: ctx.collision,
    walkers: [ctx.player, ...ctx.npcs.values()],
  };
  return beginWalk(world, walker, walk) !== "no_path";
}

/**
 * False once the walk is over, also if something cut it short. As upstream, an arrow key that is
 * still down then walks the player on, and the event waits for that too.
 */
export function isOnWalk(ctx: EventContext, walker: Walker): boolean {
  const { walk, step } = walker;
  const isKeyDown = walker === ctx.player && ctx.walkKey !== undefined;
  return walk !== undefined || step !== undefined || isKeyDown;
}
