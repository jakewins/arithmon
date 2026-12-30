import type { Scene } from "phaser";
import { ELEMENT_SLUGS, type ElementSlug } from "../data/elements";

/** Icons of 12x12. Call this in the preload of a scene. */
export function preloadElementIcons(scene: Scene): void {
  for (const slug of ELEMENT_SLUGS) {
    scene.load.image(`elem-${slug}`, `assets/ui/icons/element/${slug}_type_small.png`);
  }
}

export function addElementIcon(scene: Scene, x: number, y: number, element: ElementSlug) {
  return scene.add.image(x, y, `elem-${element}`).setOrigin(0);
}
