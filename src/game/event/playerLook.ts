import { RACE_DEFAULTS } from "../debug";
import { PLAYER_SPRITE_TEMPLATES } from "../data/npcs";
import type { PlayerState } from "../session";
import { SWIMMER } from "../world/water";
import { createWalkAnims } from "./characterArt";
import { FACING_FRAMES } from "./actions/charFace";
import type { Direction } from "./types";

/** Scenes use this look to hide the player. Upstream has an empty picture for it. */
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
  const looks = [...PLAYER_SPRITE_TEMPLATES, SWIMMER];
  if (!looks.includes(player.template)) player.template = chosenLook(player);
}

/** Draw the player with this sprite sheet from now on, also when they walk. */
export function drawLook(sprite: Phaser.GameObjects.Sprite, look: string, facing: Direction): void {
  sprite.setVisible(look !== HIDDEN_LOOK);
  if (look === HIDDEN_LOOK) return;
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
