import { RACE_DEFAULTS } from "../debug";
import { PLAYER_SPRITE_TEMPLATES } from "../data/npcs";
import type { PlayerState } from "../session";
import { createWalkAnims } from "./characterArt";
import { FACING_FRAMES } from "./actions/charFace";
import type { Direction } from "./types";

/** An empty sprite sheet, as upstream: scenes use it to hide the player. */
const HIDDEN_LOOK = "invisible";

/** The look that the player chose at the start of the game. */
export function chosenLook(player: PlayerState): string {
  return RACE_DEFAULTS[player.gameVariables.get("race_choice") ?? ""]?.template ?? "adventurer";
}

/**
 * Show the player again if a scene ended early, or if an old save has a look with no picture.
 * Upstream's maps do this with a "Default Template" event, but only where a scene is meant to end.
 */
export function restoreLook(player: PlayerState): void {
  const isDrawable = PLAYER_SPRITE_TEMPLATES.includes(player.template);
  if (!isDrawable || player.template === HIDDEN_LOOK) player.template = chosenLook(player);
}

/** Draw the player with this sprite sheet from now on, also when they walk. */
export function drawLook(sprite: Phaser.GameObjects.Sprite, look: string, facing: Direction): void {
  if (!sprite.scene.textures.exists(look)) {
    console.warn(`the player look "${look}" has no picture`);
    return;
  }
  sprite.anims.stop();
  // The animations are left from the look before.
  for (const dir of Object.keys(FACING_FRAMES)) sprite.scene.anims.remove(`walk-${dir}`);
  createWalkAnims(sprite.scene, "walk", look);
  sprite.setTexture(look, FACING_FRAMES[facing]);
}
