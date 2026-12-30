import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { timeFacts } from "../../clock";

/** `update_time player`: write the time to the game variables. They stay as they are until the next call. */
class UpdateTimeAction implements EventAction {
  type = "update_time";
  done = false;

  start(ctx: EventContext): void {
    for (const [name, value] of Object.entries(timeFacts())) ctx.variables.set(name, value);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("update_time", () => new UpdateTimeAction());
