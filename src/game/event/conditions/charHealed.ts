import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { partyOf } from "../monsterVariable";

/** `char_healed <character>`: each monster has full health. An illness or a status does not count, as upstream. */
class CharHealedCondition implements EventCondition {
  type = "char_healed";

  constructor(private args: string[]) {}

  test({ session }: EventContext): boolean {
    const party = partyOf(session, this.args[0]);
    return party.length > 0 && party.every((m) => m.currentHp === m.maxHp);
  }
}

registerCondition("char_healed", (args) => new CharHealedCondition(args));
