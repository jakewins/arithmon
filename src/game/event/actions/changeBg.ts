import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { clearPicture, showPicture, toScreenPicture } from "./changeBgShared";

/** Syntax: change_bg [<background>[,<picture>,image]]. Without arguments, the map comes back. */
class ChangeBgAction implements EventAction {
  type = "change_bg";
  done = false;

  private background?: string;
  private picture?: string;

  constructor(args: string[]) {
    this.background = args[0];
    this.picture = args[2] === "image" ? args[1] : undefined;
  }

  start(ctx: EventContext): void {
    if (this.background) {
      const picture = this.picture ? toScreenPicture(this.picture) : undefined;
      showPicture(ctx.scene, this.background, picture);
    } else {
      clearPicture(ctx.scene);
    }
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("change_bg", (args) => new ChangeBgAction(args));
