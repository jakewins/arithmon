import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

/**
 * Tuxemon syntax:
 *   is char_moved player
 *
 * True once for each step, when it ends, and once for each push against something solid, when the
 * key comes up or the direction changes. So a push in tall grass can start a battle, as upstream.
 */
class CharMovedCondition implements EventCondition {
  type = "char_moved";

  test(ctx: EventContext): boolean {
    return ctx.playerMoved || (ctx.playerPushed ?? false);
  }
}

registerCondition("char_moved", () => new CharMovedCondition());
