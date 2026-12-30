import type { Scene } from "phaser";

/**
 * Phaser sends all key events since the last frame again for each new one, also to a scene that
 * opened in between. So this is one set for all scenes.
 */
const handled = new WeakSet<KeyboardEvent>();

/**
 * Calls `handle` once for each key press, also in slow frames. A held key repeats: check `event.repeat`.
 *
 * Only the first listener in the whole game gets a press, so have one open at a time. Call the
 * returned function as the screen starts to close, because Phaser closes it only later.
 */
export function onKeyPress(scene: Scene, handle: (event: KeyboardEvent) => void): () => void {
  const listener = (event: KeyboardEvent) => {
    if (handled.has(event)) return;
    handled.add(event);
    handle(event);
  };
  const keyboard = scene.input.keyboard!;
  keyboard.on("keydown", listener);
  return () => keyboard.off("keydown", listener);
}

export type MenuKey = "up" | "down" | "left" | "right" | "confirm" | "back";

const MENU_KEYS: Record<number, MenuKey> = {
  38: "up",
  40: "down",
  37: "left",
  39: "right",
  32: "confirm", // SPACE
  90: "confirm", // Z
  13: "confirm", // ENTER
  27: "back", // ESC
  88: "back", // X
  8: "back", // BACKSPACE
};

/**
 * `onKeyPress` for menus: names the key and ignores repeats, so a held key counts once.
 * It also takes the keys that it ignores: a text field that is open too gets no letters.
 */
export function onMenuKey(scene: Scene, handle: (key: MenuKey) => void): () => void {
  // Keep the browser from scrolling or going back.
  scene.input.keyboard!.addCapture(Object.keys(MENU_KEYS).map(Number));
  return onKeyPress(scene, (event) => {
    const key = MENU_KEYS[event.keyCode];
    if (key && !event.repeat) handle(key);
  });
}
