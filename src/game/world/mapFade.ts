import type { Scene } from "phaser";
import { SCREEN_H, SCREEN_W } from "../screen";
import { FADE_DEPTH } from "./drawOrder";

/** Upstream's `fade_and_teleport`: after the maps are exchanged, the screen stays black for this and one fade. */
const EXTRA_BLACK_MS = 500;

/** The part of the journey that the new map still has to show. */
export interface Arrival {
  /** When the maps were exchanged, from `performance.now()`. */
  at: number;
  fadeMs: number;
}

function addBlack(scene: Scene, alpha: number) {
  // Dialogs and pictures are above it, as upstream.
  return scene.add
    .rectangle(0, 0, SCREEN_W, SCREEN_H, 0x000000)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(FADE_DEPTH)
    .setAlpha(alpha);
}

export function fadeOut(scene: Scene, duration: number): void {
  scene.tweens.add({ targets: addBlack(scene, 0), alpha: 1, duration });
}

/** Time that the new map took to load counts as black time. */
export function fadeIn(scene: Scene, { at, fadeMs }: Arrival, onDone: () => void): void {
  const black = addBlack(scene, 1);
  scene.tweens.add({
    targets: black,
    alpha: 0,
    delay: Math.max(0, at + fadeMs + EXTRA_BLACK_MS - performance.now()),
    duration: fadeMs,
    onComplete: () => {
      black.destroy();
      onDone();
    },
  });
}
