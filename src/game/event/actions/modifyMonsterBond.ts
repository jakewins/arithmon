import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { monstersOf } from "../monsterVariable";

/** `modify_monster_bond [variable][,amount]`: the monster in the variable, or the whole party. The amount is 1 if missing. */
class ModifyMonsterBondAction implements EventAction {
  type = "modify_monster_bond";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [variable, amount] = this.args;
    for (const monster of monstersOf(ctx, variable)) monster.changeBond(Number(amount || 1));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("modify_monster_bond", (args) => new ModifyMonsterBondAction(args));
