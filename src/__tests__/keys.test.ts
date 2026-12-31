import { EventEmitter } from "node:events";
import type { Scene } from "phaser";
import { describe, expect, it } from "vitest";
import { onKeyPress, onMenuKey, type MenuKey } from "../game/ui/keys";

const CODES = { DOWN: 40, SPACE: 32, Z: 90, ESC: 27, A: 65 };

/** Sends key events as Phaser does: within one frame, each new event brings the earlier ones again. */
class FakeKeyboard {
  private queue: KeyboardEvent[] = [];
  private scenes: EventEmitter[] = [];

  addScene(): Scene {
    const keyboard = Object.assign(new EventEmitter(), { addCapture: () => {} });
    this.scenes.push(keyboard);
    return { input: { keyboard } } as unknown as Scene;
  }

  press(key: keyof typeof CODES, repeat = false) {
    this.queue.push({ keyCode: CODES[key], repeat } as KeyboardEvent);
    for (const event of this.queue) {
      for (const scene of this.scenes) scene.emit("keydown", event);
    }
  }

  nextFrame() {
    this.queue = [];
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
      onMenuKey(keyboard.addScene(), (key) => got.push(key));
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
    const stop = onMenuKey(keyboard.addScene(), (key) => {
      if (key !== "confirm") return;
      potions--;
      stop();
    });
    for (const press of ["SPACE", "SPACE", "Z"] as const) keyboard.press(press);
    expect(potions).toBe(8);
  });

  it("does not give a press to the screen that it opens", () => {
    const keyboard = new FakeKeyboard();
    const got: string[] = [];
    const first = keyboard.addScene();
    const stop = onMenuKey(first, (key) => {
      got.push(`first ${key}`);
      stop();
      onMenuKey(keyboard.addScene(), (k) => got.push(`second ${k}`));
    });
    keyboard.press("SPACE");
    keyboard.press("DOWN");
    expect(got).toEqual(["first confirm", "second down"]);
  });

  it("ignores the repeats of a held key", () => {
    const keyboard = new FakeKeyboard();
    const got: MenuKey[] = [];
    onMenuKey(keyboard.addScene(), (key) => got.push(key));
    keyboard.press("SPACE");
    keyboard.press("SPACE", true);
    expect(got).toEqual(["confirm"]);
  });
});

describe("onKeyPress", () => {
  it("passes on repeats, once each", () => {
    const keyboard = new FakeKeyboard();
    const got: boolean[] = [];
    onKeyPress(keyboard.addScene(), (event) => got.push(event.repeat));
    keyboard.press("A");
    keyboard.press("A", true);
    expect(got).toEqual([false, true]);
  });

  // The key that chose RECHARGE is still down when the problem opens.
  it("ignores a key that was down before the screen opened, until it is pressed again", () => {
    const keyboard = new FakeKeyboard();
    const got: string[] = [];
    const stop = onMenuKey(keyboard.addScene(), () => {
      stop();
      onKeyPress(keyboard.addScene(), (event) => got.push(event.repeat ? "repeat" : "press"));
    });
    keyboard.press("SPACE");
    for (let i = 0; i < 3; i++) keyboard.press("SPACE", true);
    expect(got).toEqual([]);
    keyboard.press("SPACE");
    keyboard.press("SPACE", true);
    expect(got).toEqual(["press", "repeat"]);
  });
});
