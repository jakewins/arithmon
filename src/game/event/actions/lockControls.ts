import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** Locks count, as upstream's SinkStates do: the player is free after the last unlock. */
export const LOCK_STATE = "SinkState";

class LockControlsAction implements EventAction {
  type = "lock_controls";
  done = false;

  start(ctx: EventContext): void {
    ctx.screens?.push({ state: LOCK_STATE });
    ctx.controls.locked = true;
    this.done = true;
  }

  update(): void {
    // single-frame
  }

  cleanup(): void {
    // nothing
  }
}

registerAction("lock_controls", () => new LockControlsAction());
