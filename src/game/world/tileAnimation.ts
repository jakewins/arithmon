import type { Scene, Tilemaps } from "phaser";
import { onSceneEvent } from "../sceneEvents";

/**
 * Phaser plays the frames of animated tiles, all layers in step, but it stops them with the scene.
 * As upstream, they go on behind a menu.
 */
export function animateTilesBehindMenus(scene: Scene, map: Tilemaps.Tilemap): void {
  const layers = map.layers.map(({ tilemapLayer }) => tilemapLayer).filter((layer) => layer);
  onSceneEvent(scene, "prerender", () => {
    if (!scene.scene.isPaused()) return;
    const { time, delta } = scene.game.loop;
    for (const layer of layers) layer.updateTimer(time, delta);
  });
}
