import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { getStatus } from "../../model/monsterRegistry";

/** Syntax: has_tuxepedia player,monster,seen|caught. A caught monster is not `seen`, as upstream. */
class HasTuxepediaCondition implements EventCondition {
  type = "has_tuxepedia";

  constructor(private args: string[]) {}

  test(ctx: EventContext): boolean {
    const [, monster, label] = this.args;
    return getStatus(ctx.session.monsterRegistry, monster) === label;
  }
}

registerCondition("has_tuxepedia", (args) => new HasTuxepediaCondition(args));
