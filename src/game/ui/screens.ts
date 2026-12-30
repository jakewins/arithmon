import type { Scene } from "phaser";
import { debugBridge } from "../debug";

/** Open a scene in front of this one, which waits. main.ts has the order of the scenes. */
export function openAbove(scene: Scene, key: string, data: object, onClose: () => void): void {
  scene.scene.launch(key, data);
  scene.scene.get(key).events.once("shutdown", onClose);
}

/** Tell the debug bridge that this scene has the keys now, until it stops. Call it in `create`. */
export function announceScreen(scene: Scene): void {
  const { key } = scene.scene;
  const previous = debugBridge.getActiveScene();
  debugBridge.setScene(scene);
  debugBridge.emit("scene_started", { scene: key });
  scene.events.once("shutdown", () => {
    if (previous) debugBridge.setScene(previous);
    debugBridge.emit("scene_stopped", { scene: key });
  });
}
