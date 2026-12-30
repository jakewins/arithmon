import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { showPicture, toBattlePicture } from "./changeBgShared";

/** Syntax: change_bg_monster <background>,<monster>. Shows the monster as the enemy in a battle. */
class ChangeBgMonsterAction implements EventAction {
  type = "change_bg_monster";
  done = false;

  private background: string;
  private monster: string;

  constructor(args: string[]) {
    this.background = args[0];
    this.monster = args[1];
  }

  start(ctx: EventContext): void {
    showPicture(ctx.scene, this.background, toBattlePicture(`${this.monster}-battle`, 0));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("change_bg_monster", (args) => new ChangeBgMonsterAction(args));
