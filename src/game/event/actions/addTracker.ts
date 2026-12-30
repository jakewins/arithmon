import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** Marks a town as seen, for the map of the phone. Format: player,town */
class AddTrackerAction implements EventAction {
  type = "add_tracker";
  done = false;

  constructor(private args: string[]) {}

  start({ session }: EventContext): void {
    const town = this.args[1];
    if (!session.seenTowns.includes(town)) session.seenTowns.push(town);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("add_tracker", (args) => new AddTrackerAction(args));
