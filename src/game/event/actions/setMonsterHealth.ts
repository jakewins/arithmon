import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { monstersOf } from "../monsterVariable";

/** `set_monster_health [variable]`: full health for the monster whose id is in the variable, or for the party. */
class SetMonsterHealthAction implements EventAction {
  type = "set_monster_health";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    for (const monster of monstersOf(ctx, this.args[0])) monster.currentHp = monster.maxHp;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_monster_health", (args) => new SetMonsterHealthAction(args));
