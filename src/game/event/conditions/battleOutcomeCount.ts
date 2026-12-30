import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { battleCount, type BattleOutcome } from "../../session";
import { toBattleOutcome } from "./battleOutcome";

/**
 * is battle_outcome_count player,<outcome>,<opponent>,<count>
 *
 * True if the player had this result against the opponent `count` times or more.
 */
class BattleOutcomeCountCondition implements EventCondition {
  type = "battle_outcome_count";

  private outcome: BattleOutcome;
  private opponent: string;
  private count: number;

  constructor(args: string[]) {
    this.outcome = toBattleOutcome(args[1]);
    this.opponent = args[2];
    this.count = parseInt(args[3], 10);
  }

  test(ctx: EventContext): boolean {
    return battleCount(ctx.session.battleResults, this.opponent, this.outcome) >= this.count;
  }
}

registerCondition("battle_outcome_count", (args) => new BattleOutcomeCountCondition(args));
