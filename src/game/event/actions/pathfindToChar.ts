import type { Direction, EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { OPPOSITE, neighbor, type Tile } from "../../world/collision";
import { restTile, walkTowards } from "../../world/walker";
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
  private goal?: Tile;

  constructor(args: string[]) {
    this.targetSlug = args[0];
    this.slug = args[1];
    this.side = (args[2] || undefined) as Direction | undefined;
    this.distance = Math.max(1, Number(args[3] ?? 1) || 1);
  }

  start(ctx: EventContext): void {
    const mover = ctx.npcs.get(this.slug);
    const target = this.targetSlug === "player" ? ctx.player : ctx.npcs.get(this.targetSlug);
    if (!mover || !target) {
      this.done = true;
      return;
    }
    const from = restTile(mover);
    const to = restTile(target);
    const side = this.side ?? OPPOSITE[directionFromTo(from.x, from.y, to.x, to.y)];
    let goal = to;
    for (let i = 0; i < this.distance; i++) goal = neighbor(goal, side);
    this.goal = goal;
    // Upstream turns a mover that is already there down. Most events turn it back next.
    mover.facing = from.x === goal.x && from.y === goal.y ? "down" : side;
    this.update(ctx);
  }

  update(ctx: EventContext): void {
    const mover = ctx.npcs.get(this.slug);
    if (!mover || !ctx.collision || !this.goal) {
      this.done = true;
      return;
    }
    const world = { collision: ctx.collision, walkers: [ctx.player, ...ctx.npcs.values()] };
    const status = walkTowards(world, mover, this.goal);
    if (status === "no_path") {
      console.warn(
        `[pathfind_to_char] "${this.slug}" has no path to ${this.goal.x},${this.goal.y}`,
      );
    }
    this.done = status !== "walking";
  }

  cleanup(): void {}
}

registerAction("pathfind_to_char", (args) => new PathfindToCharAction(args));
