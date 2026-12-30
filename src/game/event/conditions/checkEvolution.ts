import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { MONSTERS, evolutionAtLevel } from "../../data/monsters";

class CheckEvolutionCondition implements EventCondition {
  type = "check_evolution";

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_args: string[]) {}

  test(ctx: EventContext): boolean {
    return ctx.session.player.monsters.some(
      (mon) => evolutionAtLevel(MONSTERS[mon.slug], mon.level) !== undefined,
    );
  }
}

registerCondition("check_evolution", (args) => new CheckEvolutionCondition(args));
