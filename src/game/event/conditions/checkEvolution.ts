import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { nextToEvolve } from "../../model/evolution";
import { withTooManyTechniques } from "../../model/party";

/** `check_evolution player`: a monster of the party wants to evolve. As upstream, the question about techniques is first. */
class CheckEvolutionCondition implements EventCondition {
  type = "check_evolution";

  test(ctx: EventContext): boolean {
    const isBusy = withTooManyTechniques(ctx.session.player.monsters) !== undefined;
    return !isBusy && nextToEvolve(ctx.session) !== undefined;
  }
}

registerCondition("check_evolution", () => new CheckEvolutionCondition());
