import type { Scene } from "phaser";
import type { ItemDef } from "../item/item";

export function itemTexture(item: ItemDef): string {
  return `item-${item.slug}`;
}

/** Call in a scene's preload. */
export function loadItemPictures(scene: Scene, items: ItemDef[]): void {
  for (const item of items) {
    if (!scene.textures.exists(itemTexture(item))) {
      scene.load.image(itemTexture(item), `assets/${item.sprite}`);
    }
  }
}
