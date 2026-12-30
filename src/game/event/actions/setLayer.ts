import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { setTint } from "../../world/tint";

/** `set_layer <r:g:b:a>`: lay a colour over the map. Without one, take it away. */
class SetLayerAction implements EventAction {
  type = "set_layer";
  done = false;

  constructor(private color?: string) {}

  start(ctx: EventContext): void {
    setTint(ctx.scene, this.color);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_layer", ([color]) => new SetLayerAction(color));
