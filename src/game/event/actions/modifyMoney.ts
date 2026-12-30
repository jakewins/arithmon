import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { numberOrVariable } from "../numbers";

/**
 * `modify_money player,<amount>` or `modify_money player,,<variable>`. As upstream, a fraction in the variable
 * means that part of the purse. The purse never goes below 0.
 */
class ModifyMoneyAction implements EventAction {
  type = "modify_money";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const { player } = ctx.session;
    const [, amount, variable = "0"] = this.args;
    const value = amount ? Number(amount) : numberOrVariable(ctx, variable);
    const change = Number.isInteger(value) ? value : Math.trunc(player.money * value);
    player.money = Math.max(0, player.money + change);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("modify_money", (args) => new ModifyMoneyAction(args));
