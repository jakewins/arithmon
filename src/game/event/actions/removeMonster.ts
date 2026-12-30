import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { monsterInVariable } from "../monsterVariable";

/** `remove_monster <variable>`: takes the monster whose id is in the variable out of the party. */
class RemoveMonsterAction implements EventAction {
  type = "remove_monster";
  done = false;

  private variable: string;

  constructor(args: string[]) {
    this.variable = args[0];
  }

  start(ctx: EventContext): void {
    const party = ctx.session.player.monsters;
    const index = party.findIndex((monster) => monster === monsterInVariable(ctx, this.variable));
    if (index >= 0) party.splice(index, 1);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("remove_monster", (args) => new RemoveMonsterAction(args));
