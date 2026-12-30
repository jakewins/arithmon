import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { chosenLook, drawLook } from "../playerLook";

/**
 * Syntax: set_template player,<sprite>[,<battle sprite>]
 *
 * `invisible` hides the player. `default` brings back the look chosen at the start.
 * The campaign changes only the player, and our battles do not show the player.
 */
class SetTemplateAction implements EventAction {
  type = "set_template";
  done = false;

  private target: string;
  private look: string;

  constructor(args: string[]) {
    this.target = args[0];
    this.look = args[1];
  }

  start(ctx: EventContext): void {
    this.done = true;
    if (this.target !== "player") {
      console.warn(`set_template: cannot change "${this.target}", only the player`);
      return;
    }
    const { player } = ctx.session;
    player.template = this.look === "default" ? chosenLook(player) : this.look;
    // The character creation cutscene has no player on the screen.
    const { player: sprite } = ctx.scene as { player?: Phaser.GameObjects.Sprite };
    if (sprite) drawLook(sprite, player.template, ctx.player.facing);
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_template", (args) => new SetTemplateAction(args));
