import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { SHELTER } from "../../model/kennels";
import { isFlagSet } from "./flag";

class SetKennelVisibleAction implements EventAction {
  type = "set_kennel_visible";
  done = false;
  private kennelName: string;
  private visible: boolean;

  constructor(args: string[]) {
    // Format: player,kennel_name,true|false
    this.kennelName = args[1];
    this.visible = isFlagSet(args[2]);
  }

  start(ctx: EventContext): void {
    this.done = true;
    if (this.kennelName === SHELTER) {
      console.error(`set_kennel_visible: the box "${SHELTER}" is always visible`);
      return;
    }
    const kennel = ctx.session.kennels[this.kennelName];
    if (kennel) kennel.visible = this.visible;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_kennel_visible", (args) => new SetKennelVisibleAction(args));
