import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { MAP_TYPES } from "../../data/maps";

class LocationTypeCondition implements EventCondition {
  type = "location_type";
  private types: string[];

  /** As upstream: one type, several as in `town:shop`, or `all`. */
  constructor(args: string[]) {
    this.types = args[0] === "all" ? MAP_TYPES : (args[0] ?? "").split(":");
  }

  test(ctx: EventContext): boolean {
    return this.types.includes(ctx.session.locationType);
  }
}

registerCondition("location_type", (args) => new LocationTypeCondition(args));
