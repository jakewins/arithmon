/**
 * The full-screen picture of change_bg, change_bg_char and change_bg_monster. It covers the map
 * and stays until the next of these actions, or until the map changes.
 */

import { SCREEN_W, SCREEN_H } from "../../screen";

/** Plain colors for backgrounds that have no picture loaded. */
const COLORS: Record<string, number> = {
  black: 0x000000,
  white: 0xffffff,
  red: 0xcc0000,
  green: 0x00aa00,
  blue: 0x2244aa,
  gradient_blue: 0x2244aa,
};

const BACKDROP_KEY = "__changeBgBackdrop";
const OVERLAY_KEY = "__changeBgOverlay";

/** In front of the map, the bubbles and the tint, but behind the dialog box. */
const BACKDROP_DEPTH = 60;

export interface Picture {
  texture: string;
  frame?: number;
  scale?: number;
  /** How far from the center of the screen upstream draws it, in pixels. Measured. */
  offsetX: number;
  offsetY: number;
}

/** Upstream does not center pictures exactly, and its offset depends on their size. */
export function toScreenPicture(texture: string): Picture {
  return { texture, offsetX: 10, offsetY: 2 };
}

/** One frame of 64x64 from a battle picture. */
export function toBattlePicture(texture: string, frame: number): Picture {
  return { texture, frame, offsetX: 3, offsetY: 0 };
}

/** A character's picture from the map, facing us, twice as large: about the size of a battle picture. */
export function toMapPicture(texture: string, hasFacings: boolean): Picture {
  return { texture, frame: hasFacings ? 1 : undefined, scale: 2, offsetX: 3, offsetY: 0 };
}

type SceneStash = Record<string, Phaser.GameObjects.GameObject | undefined>;

export function clearPicture(scene: Phaser.Scene): void {
  const stash = scene as unknown as SceneStash;
  stash[BACKDROP_KEY]?.destroy();
  stash[OVERLAY_KEY]?.destroy();
  delete stash[BACKDROP_KEY];
  delete stash[OVERLAY_KEY];
  scene.cameras?.main.setBackgroundColor(0x000000);
}

/** Show a background, with a picture on it if its texture is loaded. Returns the background. */
export function showPicture(
  scene: Phaser.Scene,
  background: string,
  picture?: Picture,
): Phaser.GameObjects.GameObject {
  clearPicture(scene);
  const stash = scene as unknown as SceneStash;
  const [x, y] = [SCREEN_W / 2, SCREEN_H / 2];
  if (scene.textures?.exists(background)) {
    stash[BACKDROP_KEY] = scene.add
      .image(x, y, background)
      .setDepth(BACKDROP_DEPTH)
      .setScrollFactor(0);
  } else {
    const color = COLORS[background] ?? COLORS.black;
    scene.cameras.main.setBackgroundColor(color);
    stash[BACKDROP_KEY] = scene.add
      .rectangle(x, y, SCREEN_W, SCREEN_H, color)
      .setDepth(BACKDROP_DEPTH)
      .setScrollFactor(0);
  }
  const backdrop = stash[BACKDROP_KEY];
  if (!picture) return backdrop;
  if (!scene.textures?.exists(picture.texture)) {
    console.warn(`change_bg: the picture "${picture.texture}" is not loaded`);
    return backdrop;
  }
  stash[OVERLAY_KEY] = scene.add
    .image(x + picture.offsetX, y + picture.offsetY, picture.texture, picture.frame)
    .setScale(picture.scale ?? 1)
    .setDepth(BACKDROP_DEPTH + 1)
    .setScrollFactor(0);
  return backdrop;
}
