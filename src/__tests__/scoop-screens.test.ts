import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import type { EventContext } from "../game/event/types";
import { loadPO } from "../game/i18n";
import { session } from "../game/session";
import { windowStub } from "./_windowStub";

const FRAME = 1 / 60;
const OPEN = 14; // frames until the window has its size
const KEY_CODES: Record<string, number> = {
  ArrowUp: 38,
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
  " ": 32,
  Enter: 13,
  Backspace: 8,
  Escape: 27,
};

/** Run one action of an event, with a stub of Phaser's keyboard. */
function open(type: string, args: string[]) {
  const { drawn, dom, game, scale, textures } = windowStub();
  const keys = new Map<number, EventEmitter & { isDown: boolean }>();
  const addKey = (code: number) => {
    const key = keys.get(code) ?? Object.assign(new EventEmitter(), { isDown: false });
    keys.set(code, key);
    return key;
  };
  const keyboard = Object.assign(new EventEmitter(), { addKey, addCapture() {} });
  const page = { events: new EventEmitter() };
  const pages: string[] = [];
  const scenes = {
    launch: (_key: string, data: { slug: string }) => pages.push(data.slug),
    get: () => page,
  };
  const scene = { add: { dom }, game, scale, textures, input: { keyboard }, scene: scenes };
  const conditions = [{ operator: "not" as const, type: "variable_set", args: ["closed:yes"] }];
  const close = { type: "set_variable", args: ["closed:yes"] };
  const engine = new EventEngine([
    { id: 1, name: type, conditions, actions: [{ type, args }, close] },
  ]);
  const step = (frames = 1) => {
    for (let i = 0; i < frames; i++) {
      const ctx = {
        scene,
        session,
        variables: session.player.gameVariables,
        interactPressed: false,
        npcs: new Map(),
        controls: { locked: false },
        player: { tileX: 0, tileY: 0, facing: "down" },
        playerMoved: false,
      };
      engine.update(ctx as unknown as EventContext, FRAME);
    }
  };
  /** The key stays down for some frames. */
  const hold = (key: string, frames: number) => {
    const event = { key, keyCode: KEY_CODES[key] ?? 0, repeat: false };
    const phaserKey = keys.get(event.keyCode);
    if (phaserKey) phaserKey.isDown = true;
    keyboard.emit("keydown", event);
    phaserKey?.emit("down", phaserKey, event);
    step(frames);
    if (phaserKey) phaserKey.isDown = false;
    step();
  };
  step(OPEN);
  return {
    step,
    hold,
    press: (...names: string[]) => names.forEach((name) => hold(name, 1)),
    /** All in one slow frame. Phaser sends the earlier events again with each new one. */
    pressInOneFrame: (...names: string[]) => {
      const events = names.map((key) => ({ key, keyCode: KEY_CODES[key] ?? 0, repeat: false }));
      events.forEach((_, i) => {
        for (const event of events.slice(0, i + 1)) keyboard.emit("keydown", event);
      });
      step();
    },
    shows: (text: string) => drawn.some((d) => d.text === text),
    pages,
    closePage: () => page.events.emit("shutdown"),
    closed: () => session.player.gameVariables.get("closed") === "yes",
  };
}

beforeAll(() => {
  loadPO(readFileSync(new URL("../../public/assets/l10n/en_US.po", import.meta.url), "utf8"));
});
beforeEach(() => {
  session.player.name = "Red";
  for (const name of ["closed", "wish"]) session.player.gameVariables.remove(name);
});

// The expected results are those of baseline/ui/name-entry.
describe("name entry", () => {
  const times = (n: number, key: string) => Array<string>(n).fill(key);
  const enterName = () => open("rename_player", ["player", "random"]);

  it.each<[string, string[], string, string]>([
    ["the first letter", [" "], "RedA", "11"],
    ["right to B", ["ArrowRight", "Enter"], "RedB", "11"],
    ["down, and on to the next column", [...times(6, "ArrowDown"), " "], "RedB", "11"],
    ["up on the first letter, which does nothing", ["ArrowUp", " "], "RedA", "11"],
    ["up from B, to the end of the column before", ["ArrowRight", "ArrowUp", " "], "Re", "13"],
    ["typed letters, digits and spaces", ["Z", "x", " ", "7"], "RedZx 7", "8"],
    ["no space at the start", [...times(3, "Backspace"), "J", "Backspace", " ", "o"], "o", "14"],
    ["no signs that are not on the screen", ["?", "é", "Escape", "Shift"], "Red", "12"],
    ["SPACE as the confirm key after a move", ["q", "ArrowRight", " "], "RedqB", "10"],
    ["the longest name", times(12, "W"), "RedWWWWWWWWWWWW", "0"],
    ["no letter more", times(13, "W"), "Text too long!", "0"],
    ["Backspace after that", [...times(13, "W"), "Backspace"], "RedWWWWWWWWWWW", "1"],
  ])("takes %s", (_, keys, name, lettersLeft) => {
    const entry = enterName();
    entry.press(...keys);
    expect(entry.shows(name)).toBe(true);
    expect(entry.shows(lettersLeft)).toBe(true);
  });

  it("sets the name with END, but not an empty one", () => {
    const entry = enterName();
    entry.press("ArrowLeft", "ArrowLeft", ...times(3, "Backspace"), " ");
    expect(entry.closed()).toBe(false);
    entry.press("J", "o", "ArrowRight", "ArrowLeft", " ");
    expect(entry.closed()).toBe(true);
    expect(session.player.name).toBe("Jo");
  });

  it("counts each press once in a slow frame", () => {
    const entry = enterName();
    entry.pressInOneFrame("S", "a", "m", "m", "y");
    expect(entry.shows("RedSammy")).toBe(true);
  });

  it("offers a held letter again", () => {
    const entry = enterName();
    entry.hold(" ", 62);
    entry.step(OPEN);
    entry.press("Escape", " ");
    expect(entry.shows("RedAA")).toBe(true);
    entry.press("ArrowRight", " ");
    expect(entry.shows("RedAAB")).toBe(true);
  });
});

// The expected results are those of baseline/ui/choose-monster.
describe("choice of a monster", () => {
  const MONSTERS = "budaye:dollfin:grintot:ignibus:memnomnom";
  const choose = () => open("choice_monster", [MONSTERS, "wish"]);
  const wish = () => session.player.gameVariables.get("wish");

  it.each<[string, string[], string]>([
    ["down", ["ArrowDown"], "budaye"],
    ["down from Pick to the next monster", ["ArrowDown", "ArrowDown", "ArrowDown"], "dollfin"],
    ["up around to the last", ["ArrowUp"], "memnomnom"],
    ["right around to the first", ["ArrowUp", "ArrowRight"], "budaye"],
    ["left around to the last", ["ArrowDown", "ArrowLeft", "ArrowLeft"], "ignibus"],
    ["not cancel", ["Escape", "ArrowDown"], "budaye"],
  ])("goes %s", (_, keys, slug) => {
    const choice = choose();
    choice.press(...keys);
    expect(choice.closed()).toBe(false);
    choice.press(" ");
    expect(choice.closed()).toBe(true);
    expect(wish()).toBe(slug);
  });

  it("opens the page of a monster and goes on after it", () => {
    const choice = choose();
    choice.press("ArrowRight", " ");
    expect(choice.pages).toEqual(["dollfin"]);
    choice.press("ArrowRight", "ArrowDown", " "); // These go to the page.
    choice.closePage();
    choice.press("ArrowDown", " ");
    expect(wish()).toBe("dollfin");
  });

  it("does not pick twice in a slow frame", () => {
    const choice = choose();
    choice.pressInOneFrame("ArrowRight", "ArrowDown", " ", "ArrowRight", " ");
    expect(wish()).toBe("dollfin");
  });
});
