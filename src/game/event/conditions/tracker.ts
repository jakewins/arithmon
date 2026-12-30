import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

/** Has the player seen this town? Format: player,town */
class TrackerCondition implements EventCondition {
  type = "tracker";

  constructor(private args: string[]) {}

  test({ session }: EventContext): boolean {
    return session.seenTowns.includes(this.args[1]);
  }
}

registerCondition("tracker", (args) => new TrackerCondition(args));
