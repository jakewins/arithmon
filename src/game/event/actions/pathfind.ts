import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { walkTowards } from "../../world/walker";

/** Tuxemon syntax: pathfind <character>,<x>,<y>. Blocks until the character is there. */
class PathfindAction implements EventAction {
  type = "pathfind";
  done = false;
  movesPlayer = false;

  private slug: string;
  private goal: { x: number; y: number };

  constructor(args: string[]) {
    this.slug = args[0];
    this.goal = { x: parseInt(args[1], 10), y: parseInt(args[2], 10) };
  }

  start(ctx: EventContext): void {
    this.movesPlayer = this.slug === "player";
    this.update(ctx);
  }

  update(ctx: EventContext): void {
    const walker = this.slug === "player" ? ctx.player : ctx.npcs.get(this.slug);
    if (!walker || !ctx.collision) {
      this.done = true;
      return;
    }
    const world = { collision: ctx.collision, walkers: [ctx.player, ...ctx.npcs.values()] };
    const status = walkTowards(world, walker, this.goal);
    if (status === "no_path") {
      const { tileX, tileY } = walker;
      console.warn(
        `[pathfind] "${this.slug}" has no path from ${tileX},${tileY} to ${this.goal.x},${this.goal.y}`,
      );
    }
    this.done = status !== "walking";
  }

  cleanup(): void {
    // The character stays where it is.
  }
}

registerAction("pathfind", (args) => new PathfindAction(args));
