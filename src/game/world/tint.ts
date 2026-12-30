import type { GameObjects, Scene } from "phaser";
import { TINT_DEPTH } from "./drawOrder";

const NAME = "tint";

const findTint = (scene: Scene) => scene.children.getByName(NAME) as GameObjects.Rectangle | null;

/** The colour over the map as events write it, such as `0:0:128:128`. */
export const tintOf = (scene: Scene): string | undefined => findTint(scene)?.getData(NAME);

/** Lay a colour over the map and its characters, or take it away. It ends with the scene. */
export function setTint(scene: Scene, color?: string): void {
  findTint(scene)?.destroy();
  if (!color) return;
  const [r, g, b, alpha] = color.split(":").map(Number);
  const { width, height } = scene.cameras.main;
  scene.add
    .rectangle(0, 0, width, height, (r << 16) | (g << 8) | b, alpha / 255)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(TINT_DEPTH)
    .setName(NAME)
    .setData(NAME, color);
}
