import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { isAcquisition } from "../../model/bond";
import { isGender } from "../../model/traits";
import { monsterInVariable, partyMonsterInVariable } from "../monsterVariable";

/**
 * `set_monster_attribute <variable>,<attribute>,<value>` for the monster whose id is in the variable, also one of a
 * trainer. As upstream, an unknown gender or variable changes nothing, and the way it came does not set the bond.
 */
class SetMonsterAttributeAction implements EventAction {
  type = "set_monster_attribute";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [variable, attribute, value] = this.args;
    this.done = true;
    const monster = monsterInVariable(ctx, variable) ?? partyMonsterInVariable(ctx, variable);
    if (!monster) return;
    if (attribute === "name") monster.name = value;
    else if (attribute === "gender" && isGender(value)) monster.gender = value;
    else if (attribute === "acquisition" && isAcquisition(value)) monster.acquisition = value;
    else console.warn(`set_monster_attribute: cannot set ${attribute} to ${value}`);
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_monster_attribute", (args) => new SetMonsterAttributeAction(args));
