import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/** `daycare player`: the screen of Granny Piper's daycare. */
class DaycareAction implements EventAction {
  type = "daycare";
  screen = "DaycareState";
  done = false;

  start(ctx: EventContext): void {
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("DaycareScene");
    scene.get("DaycareScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("daycare", () => new DaycareAction());
