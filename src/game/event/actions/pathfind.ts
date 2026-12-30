import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { findWalker, isOnWalk, sendWalker } from "../walkers";
import type { Tile } from "../../world/collision";

/**
 * Tuxemon syntax: pathfind <character>,<x>,<y>
 *
 * Blocks until the character stops, at the goal or where the way is shut.
 */
class PathfindAction implements EventAction {
  type = "pathfind";
  done = false;
  movesPlayer = false;

  private slug: string;
  private goal: Tile;

  constructor(args: string[]) {
    this.slug = args[0];
    this.goal = { x: parseInt(args[1], 10), y: parseInt(args[2], 10) };
  }

  start(ctx: EventContext): void {
    this.movesPlayer = this.slug === "player";
    const walker = findWalker(ctx, this.slug);
    if (!walker) return;
    if (!sendWalker(ctx, walker, { type: "to", goal: this.goal })) {
      const { tileX, tileY } = walker;
      console.warn(
        `[pathfind] "${this.slug}" has no path from ${tileX},${tileY} to ${this.goal.x},${this.goal.y}`,
      );
    }
  }

  update(ctx: EventContext): void {
    const walker = findWalker(ctx, this.slug);
    this.done = !walker || !isOnWalk(walker);
  }

  cleanup(): void {
    // The character stays where it is.
  }
}

registerAction("pathfind", (args) => new PathfindAction(args));
