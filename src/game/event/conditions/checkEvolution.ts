import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { nextToEvolve } from "../../model/evolution";

/** `check_evolution player`: a monster of the party wants to evolve. */
class CheckEvolutionCondition implements EventCondition {
  type = "check_evolution";

  test(ctx: EventContext): boolean {
    return nextToEvolve(ctx.session) !== undefined;
  }
}

registerCondition("check_evolution", () => new CheckEvolutionCondition());
