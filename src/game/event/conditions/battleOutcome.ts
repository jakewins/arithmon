import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { battleCount, type BattleOutcome } from "../../session";

export function toBattleOutcome(text: string): BattleOutcome {
  if (text === "won" || text === "lost" || text === "draw") return text;
  throw new Error(`unknown battle outcome "${text}"`);
}

/**
 * is battle_outcome player,<outcome>,<opponent>
 *
 * True if the player ever had this result against the opponent. Some of our own files have the last
 * two the other way round, and we accept that too. We keep results of the player only.
 */
class BattleOutcomeCondition implements EventCondition {
  type = "battle_outcome";

  private outcome: BattleOutcome;
  private opponent: string;

  constructor([, second = "", third = ""]: string[]) {
    const swapped = ["won", "lost", "draw"].includes(third);
    this.outcome = toBattleOutcome(swapped ? third : second);
    this.opponent = swapped ? second : third;
  }

  test(ctx: EventContext): boolean {
    return battleCount(ctx.session.battleResults, this.opponent, this.outcome) > 0;
  }
}

registerCondition("battle_outcome", (args) => new BattleOutcomeCondition(args));
