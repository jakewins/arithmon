import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `add_step_tracker player,<id>,<steps>[,<milestones>]`, with a colon between milestones. One that is there stays. */
class AddStepTrackerAction implements EventAction {
  type = "add_step_tracker";
  done = false;

  constructor(private args: string[]) {}

  start({ session }: EventContext): void {
    const [character, id, steps, milestones = ""] = this.args;
    this.done = true;
    if (character !== "player") {
      console.warn(`add_step_tracker: we count only the player's steps, not those of ${character}`);
      return;
    }
    session.player.stepTrackers[id] ??= {
      left: Number(steps),
      milestones: milestones.split(":").filter(Boolean).map(Number),
    };
  }

  update(): void {}
  cleanup(): void {}
}

/** `remove_step_tracker player,<id>` */
class RemoveStepTrackerAction implements EventAction {
  type = "remove_step_tracker";
  done = false;

  constructor(private args: string[]) {}

  start({ session }: EventContext): void {
    const [character, id] = this.args;
    if (character === "player") delete session.player.stepTrackers[id];
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("add_step_tracker", (args) => new AddStepTrackerAction(args));
registerAction("remove_step_tracker", (args) => new RemoveStepTrackerAction(args));
