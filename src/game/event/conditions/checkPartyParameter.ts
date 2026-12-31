import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { MONSTERS } from "../../data/monsters";
import { compareNumbers } from "../compare";

/**
 * `check_party_parameter player,<attribute>,<value>,<operator>,<times>`: compares how many monsters of the party have
 * the value with `times`, which counts as no more than the size of the party. The campaign asks for their stage.
 */
class CheckPartyParameterCondition implements EventCondition {
  type = "check_party_parameter";

  constructor(private args: string[]) {}

  test(ctx: EventContext): boolean {
    const [, attribute, value, operator, times] = this.args;
    const { monsters } = ctx.session.player;
    if (monsters.length === 0) return false;
    const count = monsters.filter((monster) => {
      const attributes: Record<string, unknown> = {
        ...monster,
        stage: MONSTERS[monster.slug].stage,
      };
      return String(attributes[attribute]) === value;
    }).length;
    return compareNumbers(count, operator, Math.min(Number(times), monsters.length));
  }
}

registerCondition("check_party_parameter", (args) => new CheckPartyParameterCondition(args));
