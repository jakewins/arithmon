import type { Scene } from "phaser";

/** The border picture of upstream's windows has 3x3 tiles of 6 pixels. */
export const BOX_TILE = 6;
/** So wide is the part of the border that is not white. */
export const BOX_EDGE = 5;

/** A white window with upstream's purple border. `x` and `y` are its top left corner. */
export function addPurpleBox(scene: Scene, x: number, y: number, w: number, h: number) {
  return scene.add
    .nineslice(x, y, "borders", undefined, w, h, BOX_TILE, BOX_TILE, BOX_TILE, BOX_TILE)
    .setOrigin(0);
}
