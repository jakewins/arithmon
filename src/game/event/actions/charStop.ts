import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { findWalker } from "../walkers";

/** Tuxemon syntax: char_stop <character>. It finishes its step. It can wander off again later. */
class CharStopAction implements EventAction {
  type = "char_stop";
  done = false;

  private target: string;

  constructor(args: string[]) {
    this.target = args[0];
  }

  start(ctx: EventContext): void {
    const walker = findWalker(ctx, this.target);
    if (walker) walker.walk = undefined;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("char_stop", (args) => new CharStopAction(args));
