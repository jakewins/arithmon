import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { compareNumbers } from "../compare";
import { numberOrVariable } from "../numbers";

/** `money_is player,<comparison>,<number or variable>` */
class MoneyIsCondition implements EventCondition {
  type = "money_is";

  constructor(private args: string[]) {}

  test(ctx: EventContext): boolean {
    const [, operator, amount] = this.args;
    return compareNumbers(ctx.session.player.money, operator, numberOrVariable(ctx, amount));
  }
}

registerCondition("money_is", (args) => new MoneyIsCondition(args));
