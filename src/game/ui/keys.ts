import type { Scene } from "phaser";

/**
 * Phaser sends all key events since the last frame again for each new one, also to a scene that
 * opened in between. So this is one set for all scenes.
 */
const handled = new WeakSet<KeyboardEvent>();

/** From when the game takes keys for its newest menu, by the clock of the key events. */
let listensFrom = 0;

/**
 * Keys count again when the next picture is drawn. Call it when a menu opens: in a slow frame the
 * player may press before the menu is there to see. `onKeyPress` calls it for a new screen,
 * and `onMenuKey` after each choice.
 * With `waitMs`, keys count only that long after the picture.
 */
export function ignoreKeysUntilDrawn(scene: Scene, waitMs = 0): void {
  listensFrom = Infinity;
  scene.game.events.once("postrender", () => (listensFrom = performance.now() + waitMs));
}

/** Down and ENTER in one quick go are for the second line. If Down is lost, ENTER must not count. */
const LOST_ARROW_MS = 300;
let confirmsFrom = 0;

/** Call it when a menu ignores an arrow because it is still opening. */
export function loseArrow(time = performance.now()): void {
  confirmsFrom = Math.max(confirmsFrom, time + LOST_ARROW_MS);
}

/** The key was pressed before the player could see the menu that it would go to. */
export function isTooEarly({ keyCode, timeStamp }: KeyboardEvent): boolean {
  if (timeStamp < listensFrom) {
    if (Object.values(ARROW_KEYS).includes(keyCode)) loseArrow(timeStamp);
    return true;
  }
  return MENU_KEYS[keyCode] === "confirm" && timeStamp < confirmsFrom;
}

/**
 * Calls `handle` once for each key press, also in slow frames. A held key repeats: check `event.repeat`.
 * The repeats of a key that was already down when the screen opened do not count.
 * With `waitMs`, keys count only that long after the first picture and after the last ignored press.
 *
 * Only the first listener in the whole game gets a press, so have one open at a time. Call the
 * returned function as the screen starts to close, because Phaser closes it only later.
 */
export function onKeyPress(
  scene: Scene,
  handle: (event: KeyboardEvent) => void,
  waitMs = 0,
): () => void {
  const pressedHere = new Set<number>();
  const listener = (event: KeyboardEvent) => {
    if (handled.has(event)) return;
    handled.add(event);
    if (isTooEarly(event)) {
      if (waitMs && !event.repeat) listensFrom = Math.max(listensFrom, event.timeStamp + waitMs);
      return;
    }
    if (event.repeat && !pressedHere.has(event.keyCode)) return;
    pressedHere.add(event.keyCode);
    handle(event);
  };
  ignoreKeysUntilDrawn(scene, waitMs);
  const keyboard = scene.input.keyboard!;
  keyboard.on("keydown", listener);
  return () => keyboard.off("keydown", listener);
}

/**
 * Calls `handle` once, for the first press of any key. It also takes a press from before the first picture:
 * here nothing can be chosen by mistake, and whoever presses only once must not wait forever.
 * The next screen does not get this press.
 */
export function onFirstPress(scene: Scene, handle: () => void): () => void {
  const keyboard = scene.input.keyboard!;
  const stop = () => keyboard.off("keydown", listener);
  const listener = (event: KeyboardEvent) => {
    if (event.repeat || handled.has(event)) return;
    handled.add(event);
    stop();
    handle();
  };
  keyboard.on("keydown", listener);
  return stop;
}

/** Calls `handle` for the keys that talk to people and turn pages. A held key is one press, as upstream. */
export function onInteractKey(scene: Scene, handle: () => void): void {
  const press = (event: KeyboardEvent) => {
    if (!event.repeat && !isTooEarly(event)) handle();
  };
  for (const key of ["SPACE", "Z", "ENTER"]) scene.input.keyboard!.on(`keydown-${key}`, press);
}

/** Measures how long a key stays down. */
export class KeyHold {
  private key?: Phaser.Input.Keyboard.Key;
  private seconds = 0;
  private isNew = false;

  start(key: Phaser.Input.Keyboard.Key): void {
    this.key = key;
    this.isNew = true;
  }

  stop(): void {
    this.key = undefined;
  }

  /** Call once in each frame. Returns the seconds since the press, or 0 if the key is up. */
  update(dt: number): number {
    if (!this.key?.isDown) {
      this.stop();
      return 0;
    }
    // The time of a slow frame may be from before the press.
    this.seconds = this.isNew ? 0 : this.seconds + dt;
    this.isNew = false;
    return this.seconds;
  }
}

export type MenuKey = ArrowKey | "confirm" | "back";

export type ArrowKey = "up" | "down" | "left" | "right";

export const ARROW_KEYS = { up: 38, down: 40, left: 37, right: 39 };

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
  66: "back", // B
  8: "back", // BACKSPACE
};

/**
 * `onKeyPress` for menus: names the key and ignores repeats, so a held key counts once.
 * It also takes the keys that it ignores: a text field that is open too gets no letters.
 */
export function onMenuKey(
  scene: Scene,
  handle: (key: MenuKey, event: KeyboardEvent) => void,
): () => void {
  // Keep the browser from scrolling or going back.
  scene.input.keyboard!.addCapture(Object.keys(MENU_KEYS).map(Number));
  return onKeyPress(scene, (event) => {
    const key = MENU_KEYS[event.keyCode];
    if (!key || event.repeat) return;
    // What comes after a choice or a way back is something that the player has not seen.
    if (key === "confirm" || key === "back") ignoreKeysUntilDrawn(scene);
    handle(key, event);
  });
}

const REPEAT_DELAY = 0.5;

/** Repeats an arrow key on each frame while it is held longer than half a second, as upstream. */
export class ArrowRepeat {
  private hold = new KeyHold();
  private arrow: ArrowKey = "up";

  constructor(private scene: Scene) {
    // Phaser sees a key as down only if it knew the key before the press.
    for (const code of Object.values(ARROW_KEYS)) scene.input.keyboard!.addKey(code);
  }

  start(arrow: ArrowKey): void {
    this.arrow = arrow;
    this.hold.start(this.scene.input.keyboard!.addKey(ARROW_KEYS[arrow]));
  }

  stop(): void {
    this.hold.stop();
  }

  /** Call once in each frame. Returns the arrow if it counts as one more press. */
  update(dt: number): ArrowKey | undefined {
    return this.hold.update(dt) >= REPEAT_DELAY ? this.arrow : undefined;
  }
}
