import { EventEmitter } from "node:events";
import type { Scene } from "phaser";
import { describe, expect, it } from "vitest";
import { ignoreKeysUntilDrawn, onKeyPress, onMenuKey, type MenuKey } from "../game/ui/keys";

const CODES = { DOWN: 40, SPACE: 32, Z: 90, ESC: 27, A: 65 };

/** Sends key events as Phaser does: within one frame, each new event brings the earlier ones again. */
class FakeKeyboard {
  private queue: KeyboardEvent[] = [];
  private scenes: EventEmitter[] = [];
  private game = { events: new EventEmitter() };

  /** A scene that was drawn once after `open`. */
  addScene(open: (scene: Scene) => void): void {
    open(this.addUndrawnScene());
    this.nextFrame();
  }

  addUndrawnScene(): Scene {
    const keyboard = Object.assign(new EventEmitter(), { addCapture: () => {} });
    this.scenes.push(keyboard);
    return { input: { keyboard }, game: this.game } as unknown as Scene;
  }

  press(key: keyof typeof CODES, repeat = false) {
    const timeStamp = performance.now();
    this.queue.push({ keyCode: CODES[key], repeat, timeStamp } as KeyboardEvent);
    for (const event of this.queue) {
      for (const scene of this.scenes) scene.emit("keydown", event);
    }
  }

  nextFrame() {
    this.queue = [];
    this.game.events.emit("postrender");
  }
}

describe("onMenuKey", () => {
  it.each([
    { presses: ["SPACE", "SPACE"], keys: ["confirm", "confirm"] },
    { presses: ["DOWN", "SPACE"], keys: ["down", "confirm"] },
    { presses: ["SPACE", "Z", "ESC"], keys: ["confirm", "confirm", "back"] },
    { presses: ["A", "DOWN"], keys: ["down"] },
  ] as const)("counts $presses once each, in one frame or in several", ({ presses, keys }) => {
    for (const isSlow of [true, false]) {
      const keyboard = new FakeKeyboard();
      const got: MenuKey[] = [];
      keyboard.addScene((scene) => onMenuKey(scene, (key) => got.push(key)));
      for (const press of presses) {
        keyboard.press(press);
        if (!isSlow) keyboard.nextFrame();
      }
      expect(got).toEqual(keys);
    }
  });

  it("hears nothing after a press closes the screen", () => {
    const keyboard = new FakeKeyboard();
    let potions = 9;
    keyboard.addScene((scene) => {
      const stop = onMenuKey(scene, (key) => {
        if (key !== "confirm") return;
        potions--;
        stop();
      });
    });
    for (const press of ["SPACE", "SPACE", "Z"] as const) keyboard.press(press);
    expect(potions).toBe(8);
  });

  it("gives no press to a screen that is not drawn yet", () => {
    const keyboard = new FakeKeyboard();
    const got: string[] = [];
    keyboard.addScene((first) => {
      const stop = onMenuKey(first, (key) => {
        got.push(`first ${key}`);
        stop();
        onMenuKey(keyboard.addUndrawnScene(), (k) => got.push(`second ${k}`));
      });
    });
    keyboard.press("SPACE");
    keyboard.press("SPACE");
    keyboard.nextFrame();
    keyboard.press("DOWN");
    expect(got).toEqual(["first confirm", "second down"]);
  });

  // FIGHT and its techniques are one scene. The second press would attack.
  it("gives no press to a menu that opened in the same scene and is not drawn yet", () => {
    const keyboard = new FakeKeyboard();
    let opened = 0;
    keyboard.addScene((scene) =>
      onMenuKey(scene, () => {
        opened++;
        ignoreKeysUntilDrawn(scene);
      }),
    );
    keyboard.press("SPACE");
    keyboard.press("SPACE");
    expect(opened).toBe(1);
    keyboard.nextFrame();
    keyboard.press("SPACE");
    expect(opened).toBe(2);
  });

  it("ignores the repeats of a held key", () => {
    const keyboard = new FakeKeyboard();
    const got: MenuKey[] = [];
    keyboard.addScene((scene) => onMenuKey(scene, (key) => got.push(key)));
    keyboard.press("SPACE");
    keyboard.press("SPACE", true);
    expect(got).toEqual(["confirm"]);
  });
});

describe("onKeyPress", () => {
  it("passes on repeats, once each", () => {
    const keyboard = new FakeKeyboard();
    const got: boolean[] = [];
    keyboard.addScene((scene) => onKeyPress(scene, (event) => got.push(event.repeat)));
    keyboard.press("A");
    keyboard.press("A", true);
    expect(got).toEqual([false, true]);
  });

  // The key that chose RECHARGE is still down when the problem opens.
  it("ignores a key that was down before the screen opened, until it is pressed again", () => {
    const keyboard = new FakeKeyboard();
    const got: string[] = [];
    keyboard.press("SPACE");
    keyboard.addScene((scene) =>
      onKeyPress(scene, (event) => got.push(event.repeat ? "repeat" : "press")),
    );
    for (let i = 0; i < 3; i++) keyboard.press("SPACE", true);
    expect(got).toEqual([]);
    keyboard.press("SPACE");
    keyboard.press("SPACE", true);
    expect(got).toEqual(["press", "repeat"]);
  });
});
