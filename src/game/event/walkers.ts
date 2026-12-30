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

/** False once the walk is over, also if something cut it short. */
export function isOnWalk({ walk, step }: Walker): boolean {
  return walk !== undefined || step !== undefined;
}
