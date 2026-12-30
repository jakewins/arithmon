import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { compareNumbers } from "../compare";

/** `money_is player,<comparison>,<number>` */
class MoneyIsCondition implements EventCondition {
  type = "money_is";

  constructor(private args: string[]) {}

  test(ctx: EventContext): boolean {
    const [, operator, amount] = this.args;
    return compareNumbers(ctx.session.player.money, operator, Number(amount));
  }
}

registerCondition("money_is", (args) => new MoneyIsCondition(args));
