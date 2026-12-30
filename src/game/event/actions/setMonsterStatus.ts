import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { monstersOf } from "../monsterVariable";

/** `set_monster_status [variable]`: no status for the monster whose id is in the variable, or for the party. */
class SetMonsterStatusAction implements EventAction {
  type = "set_monster_status";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    for (const monster of monstersOf(ctx, this.args[0])) monster.status = null;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_monster_status", (args) => new SetMonsterStatusAction(args));
