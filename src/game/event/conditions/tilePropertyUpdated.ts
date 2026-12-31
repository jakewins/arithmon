import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

/** `tile_property_updated surfable,<1 or 0>`: the water of this map is open, or shut. */
class TilePropertyUpdatedCondition implements EventCondition {
  type = "tile_property_updated";

  constructor(private args: string[]) {}

  test({ collision }: EventContext): boolean {
    return this.args[0] === "surfable" && collision?.isWaterOpen === Number(this.args[1]) > 0;
  }
}

registerCondition("tile_property_updated", (args) => new TilePropertyUpdatedCondition(args));
