import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { withTooManyTechniques } from "../../model/party";

/** `check_max_tech player`: a monster of the party knows more than four techniques. */
class CheckMaxTechCondition implements EventCondition {
  type = "check_max_tech";

  test(ctx: EventContext): boolean {
    return withTooManyTechniques(ctx.session.player.monsters) !== undefined;
  }
}

registerCondition("check_max_tech", () => new CheckMaxTechCondition());
