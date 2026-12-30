import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { findWalker } from "../walkers";
import { RUN_SPEED } from "../../world/walker";

/**
 * Tuxemon syntax: char_run <character>
 *
 * The character runs from its next step until it stops. As upstream, one that stands still does not
 * start to run.
 */
class CharRunAction implements EventAction {
  type = "char_run";
  done = false;

  private slug: string;

  constructor(args: string[]) {
    this.slug = args[0];
  }

  start(ctx: EventContext): void {
    const walker = findWalker(ctx, this.slug);
    if (walker?.step) walker.speed = RUN_SPEED;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("char_run", (args) => new CharRunAction(args));
