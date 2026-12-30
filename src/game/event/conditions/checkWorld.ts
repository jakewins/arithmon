import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { tintOf } from "../../world/tint";

/**
 * `check_world layer,<r:g:b:a>`: is this the colour over the map? Without a colour: is there none?
 * Upstream's description says so too, but its code is always true then, and the night takes away
 * the colour of a flashback.
 */
class CheckWorldCondition implements EventCondition {
  type = "check_world";

  constructor(
    what: string,
    private color?: string,
  ) {
    if (what !== "layer") throw new Error(`check_world does not know "${what}"`);
  }

  test(ctx: EventContext): boolean {
    return tintOf(ctx.scene) === this.color;
  }
}

registerCondition("check_world", ([what, color]) => new CheckWorldCondition(what, color));
