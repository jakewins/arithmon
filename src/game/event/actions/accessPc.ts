import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

class AccessPcAction implements EventAction {
  type = "access_pc";
  screen = "PCState";
  done = false;

  start({ scene }: EventContext): void {
    scene.scene.launch("StorageScene");
    scene.scene.get("StorageScene").events.once("shutdown", () => (this.done = true));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("access_pc", () => new AccessPcAction());
