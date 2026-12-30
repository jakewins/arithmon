import type { Scene } from "phaser";

/**
 * Listens to an event of the scene until the scene stops. Phaser keeps the listeners when a scene
 * stops, and each map is a new start of the same scene, so a plain `events.on` adds one more each time.
 * The returned function stops it earlier.
 */
export function onSceneEvent<Args extends unknown[]>(
  scene: Scene,
  event: string,
  listener: (...args: Args) => void,
): () => void {
  const stop = () => {
    scene.events.off(event, listener);
    scene.events.off("shutdown", stop);
  };
  scene.events.on(event, listener);
  scene.events.once("shutdown", stop);
  return stop;
}
