import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `modify_money player,<amount>`. The purse never goes below 0. */
class ModifyMoneyAction implements EventAction {
  type = "modify_money";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const { player } = ctx.session;
    player.money = Math.max(0, player.money + Number(this.args[1]));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("modify_money", (args) => new ModifyMoneyAction(args));
