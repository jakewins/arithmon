import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { LOCK_STATE } from "./lockControls";

class UnlockControlsAction implements EventAction {
  type = "unlock_controls";
  done = false;

  start(ctx: EventContext): void {
    const screens = ctx.screens ?? [];
    const last = screens.map((s) => s.state).lastIndexOf(LOCK_STATE);
    if (last >= 0) screens.splice(last, 1);
    ctx.controls.locked = screens.some((s) => s.state === LOCK_STATE);
    this.done = true;
  }

  update(): void {
    // single-frame
  }

  cleanup(): void {
    // nothing
  }
}

registerAction("unlock_controls", () => new UnlockControlsAction());
