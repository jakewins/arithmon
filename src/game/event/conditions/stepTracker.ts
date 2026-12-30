import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

/** `step_tracker player,<id>,<milestone>`: the tracker has this milestone, and no more steps than that are left. */
class StepTrackerCondition implements EventCondition {
  type = "step_tracker";

  constructor(private args: string[]) {}

  test({ session }: EventContext): boolean {
    const [character, id, milestone] = this.args;
    const tracker = character === "player" ? session.player.stepTrackers[id] : undefined;
    if (!tracker) return false;
    return tracker.milestones.includes(Number(milestone)) && tracker.left <= Number(milestone);
  }
}

registerCondition("step_tracker", (args) => new StepTrackerCondition(args));
