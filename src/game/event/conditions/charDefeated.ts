import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { isPartyDefeated } from "../lostBattle";

class CharDefeatedCondition implements EventCondition {
  type = "char_defeated";

  private target: string;

  constructor(args: string[]) {
    // Syntax: char_defeated player
    this.target = args[0];
  }

  test(ctx: EventContext): boolean {
    if (this.target === "player") {
      return isPartyDefeated(ctx.session);
    }
    return false;
  }
}

registerCondition("char_defeated", (args) => new CharDefeatedCondition(args));
