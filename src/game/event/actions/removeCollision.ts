import { openObstacle } from "../../world/collision";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/** remove_collision <name>: opens the closed tiles with this name until the player leaves the map. */
class RemoveCollisionAction implements EventAction {
  type = "remove_collision";
  done = false;

  constructor(private args: string[]) {}

  start({ collision }: EventContext): void {
    if (collision) openObstacle(collision, this.args[0]);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("remove_collision", (args) => new RemoveCollisionAction(args));
