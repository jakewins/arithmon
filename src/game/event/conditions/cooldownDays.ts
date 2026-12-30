import { dayNumber } from "../../clock";
import { registerCondition } from "../registry";
import type { EventCondition, EventContext, GameVariables } from "../types";

/** Days. A clock that goes back less far, and then forward again, does not shorten the wait. */
const MAX_SET_BACK = 7;

/**
 * cooldown_days <days>,<variable>: true if this many midnights have passed since the event ran.
 *
 * The variable holds the day on which the wait is over. Upstream starts the wait when it tests this, which is
 * on each frame, so its gardener never gives anything. Ours starts it when the event has run.
 */
class CooldownDaysCondition implements EventCondition {
  type = "cooldown_days";
  private days: number;
  private variable: string;

  constructor(args: string[]) {
    this.days = Number(args[0]);
    this.variable = args[1];
  }

  test({ variables }: EventContext): boolean {
    const end = Number(variables.get(this.variable) ?? 0);
    const today = dayNumber();
    // The clock was wrong when the wait began. Wait again from today, so that it is not for years.
    if (end > today + this.days + MAX_SET_BACK) this.startWait(variables);
    return !(today < end);
  }

  onEventEnd({ variables }: EventContext): void {
    this.startWait(variables);
  }

  private startWait(variables: GameVariables): void {
    variables.set(this.variable, String(dayNumber() + this.days));
  }
}

registerCondition("cooldown_days", (args) => new CooldownDaysCondition(args));
