import type { Direction, EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { OPPOSITE, neighbor, type Tile } from "../../world/collision";
import { restTile } from "../../world/walker";
import { findWalker, isOnWalk, sendWalker } from "../walkers";
import { directionFromTo } from "./charFace";

/**
 * Tuxemon syntax: pathfind_to_char <target>,<mover>[,direction][,distance]
 *
 * The mover walks to the tile on the `direction` side of the target, `distance` tiles away.
 * By default that is the near side and 1 tile. Blocks until the mover is there.
 */
class PathfindToCharAction implements EventAction {
  type = "pathfind_to_char";
  done = false;

  private targetSlug: string;
  private slug: string;
  private side?: Direction;
  private distance: number;

  constructor(args: string[]) {
    this.targetSlug = args[0];
    this.slug = args[1];
    this.side = (args[2] || undefined) as Direction | undefined;
    this.distance = Math.max(1, Number(args[3] ?? 1) || 1);
  }

  start(ctx: EventContext): void {
    const mover = findWalker(ctx, this.slug);
    const target = findWalker(ctx, this.targetSlug);
    if (!mover || !target) {
      this.done = true;
      return;
    }
    const from = restTile(mover);
    const to = restTile(target);
    const side = this.side ?? OPPOSITE[directionFromTo(from.x, from.y, to.x, to.y)];
    let goal: Tile = to;
    for (let i = 0; i < this.distance; i++) goal = neighbor(goal, side);
    const isThere = from.x === goal.x && from.y === goal.y;
    // Upstream turns a mover that is already there down, so it looks past the target. Ours looks at it.
    mover.facing = isThere ? OPPOSITE[side] : side;
    if (!sendWalker(ctx, mover, { type: "to", goal })) {
      console.warn(`[pathfind_to_char] "${this.slug}" has no path to ${goal.x},${goal.y}`);
    }
  }

  update(ctx: EventContext): void {
    const mover = findWalker(ctx, this.slug);
    this.done = !mover || !isOnWalk(ctx, mover);
  }

  cleanup(): void {}
}

registerAction("pathfind_to_char", (args) => new PathfindToCharAction(args));
