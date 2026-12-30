import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { getNpc } from "../../data/npcs";
import { ART_WAIT, battleTexture, loadBattleArt, loadCharacterArt } from "../characterArt";
import { showPicture, toBattlePicture, toMapPicture, type Picture } from "./changeBgShared";

/** Syntax: change_bg_char <background>,<character>. Shows the character as in a battle. */
class ChangeBgCharAction implements EventAction {
  type = "change_bg_char";
  done = false;

  private background: string;
  private slug: string;
  private waited = 0;

  constructor(args: string[]) {
    this.background = args[0];
    this.slug = args[1];
  }

  start(ctx: EventContext): void {
    const { scene } = ctx;
    const picture = this.picture();
    if (!picture || scene.textures.exists(picture.texture)) {
      if (!picture) console.error(`change_bg_char: no character "${this.slug}"`);
      showPicture(scene, this.background, picture);
      this.done = true;
      return;
    }
    const backdrop = showPicture(scene, this.background);
    const load = getNpc(this.slug)?.combatSheet ? loadBattleArt : loadCharacterArt;
    void load(scene, this.slug).then(() => {
      // A later change_bg may have replaced this background meanwhile.
      if (backdrop.active) showPicture(scene, this.background, picture);
      this.done = true;
    });
  }

  /** Some characters have no battle picture (see `combatSheet`): they show their map picture. */
  private picture(): Picture | undefined {
    const npc = getNpc(this.slug);
    if (!npc) return undefined;
    const battle = battleTexture(this.slug);
    return battle ? toBattlePicture(battle, FRONT) : toMapPicture(npc.spritesheet, !npc.staticProp);
  }

  update(_ctx: EventContext, dt: number): void {
    this.waited += dt;
    if (this.waited >= ART_WAIT) this.done = true;
  }

  cleanup(): void {}
}

/** A battle picture has the back of the character, then the front. */
const FRONT = 1;

registerAction("change_bg_char", (args) => new ChangeBgCharAction(args));
