import type { Direction, EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { findWalker, isOnWalk, sendWalker } from "../walkers";
import { DIRECTIONS } from "../../world/collision";

/** "right 2" is two steps to the right, and "right" is one. */
function parseSteps(move: string): Direction[] {
  const [name, count = "1"] = move.trim().split(/\s+/);
  const dir = DIRECTIONS.find((known) => known === name);
  if (!dir || !/^\d+$/.test(count)) throw new Error(`char_move: cannot read the move "${move}"`);
  return Array<Direction>(Number(count)).fill(dir);
}

/**
 * Tuxemon syntax: char_move <character>,<direction> [tiles],...
 *
 * Takes exactly these steps. Blocks until they are done, so it waits if something is in the way.
 */
class CharMoveAction implements EventAction {
  type = "char_move";
  done = false;
  movesPlayer = false;

  private slug: string;
  private steps: Direction[];

  constructor(args: string[]) {
    this.slug = args[0];
    this.steps = args.slice(1).flatMap(parseSteps);
  }

  start(ctx: EventContext): void {
    this.movesPlayer = this.slug === "player";
    const walker = findWalker(ctx, this.slug);
    if (walker) sendWalker(ctx, walker, { type: "along", steps: [...this.steps] });
  }

  update(ctx: EventContext): void {
    const walker = findWalker(ctx, this.slug);
    this.done = !walker || !isOnWalk(walker);
  }

  cleanup(): void {}
}

registerAction("char_move", (args) => new CharMoveAction(args));
