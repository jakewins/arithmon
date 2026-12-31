import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `update_tile_properties surfable,<1 or 0>` opens or shuts the water of this map. */
class UpdateTilePropertiesAction implements EventAction {
  type = "update_tile_properties";
  done = false;

  constructor(private args: string[]) {}

  start({ collision }: EventContext): void {
    if (this.args[0] === "surfable" && collision) collision.isWaterOpen = Number(this.args[1]) > 0;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("update_tile_properties", (args) => new UpdateTilePropertiesAction(args));
