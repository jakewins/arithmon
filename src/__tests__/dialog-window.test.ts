import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { DialogBox, toPages, wrapLines, type DialogLayout } from "../game/event/ui/dialogBox";
import { EventEngine } from "../game/event/engine";
import type { EventContext } from "../game/event/types";
import { loadPO, t } from "../game/i18n";
import { session } from "../game/session";
import { windowStub } from "./_windowStub";

const FRAME = 1 / 60;
const OPEN = 13; // frames until the window has its size
const SPACE = 32;
const SHADOW = "#c0c0c0";

class StubKey extends EventEmitter {
  isDown = false;
}

/** Run one action of an event in a scene of 1280x720 screen pixels, as in baseline/ui. */
function run(type: string, args: string[]) {
  const { drawn, dom, game, scale, textures } = windowStub();
  const keys = new Map<number, StubKey>();
  const addKey = (code: number) => {
    const key = keys.get(code) ?? new StubKey();
    keys.set(code, key);
    return key;
  };
  const scene = { add: { dom }, game, scale, textures, input: { keyboard: { addKey } } };
  const engine = new EventEngine([
    {
      id: 1,
      name: type,
      conditions: [{ operator: "not", type: "variable_set", args: ["window_done:yes"] }],
      actions: [
        { type, args },
        { type: "set_variable", args: ["window_done:yes"] },
      ],
    },
  ]);
  const step = (frames = 1, interactPressed = false) => {
    for (let i = 0; i < frames; i++) {
      const ctx = {
        scene,
        session,
        variables: session.player.gameVariables,
        interactPressed,
        npcs: new Map(),
        controls: { locked: false },
        player: { tileX: 0, tileY: 0, facing: "down" },
        playerMoved: false,
      };
      engine.update(ctx as unknown as EventContext, FRAME);
    }
  };
  return {
    step,
    confirm: () => step(1, true),
    hold: (code: number, frames: number) => {
      const key = keys.get(code)!;
      key.isDown = true;
      key.emit("down", key, { repeat: false });
      step(frames);
      key.isDown = false;
      step();
    },
    /** All in one frame: a tap, which Phaser then sends again `times - 1` times. */
    tapInSlowFrame: (code: number, times: number) => {
      const key = keys.get(code)!;
      const event = { repeat: false };
      for (let i = 0; i < times; i++) key.emit("down", key, event);
    },
    letters: () => drawn.filter((d) => d.color !== SHADOW),
    text: () =>
      drawn
        .filter((d) => d.color !== SHADOW)
        .map((d) => d.text)
        .join(""),
    done: () => session.player.gameVariables.get("window_done") === "yes",
  };
}

afterEach(() => {
  for (const name of ["window_done", "answer"]) session.player.gameVariables.remove(name);
});

describe("dialog text", () => {
  it.each([
    ["one\n two\n", ["one", " two"]],
    ["one", ["one"]],
  ])("splits %j into pages at each new line", (text, pages) => {
    expect(toPages(text)).toEqual(pages);
  });

  it.each([
    // The breaks of baseline/ui/dialog-box: bottomright.png, five-lines-1.png and talk-*.png.
    [
      "Alex: I'm still fuming about what happened at Greenwash. I had to cancel a whole order of peonies because of the contamination.",
      [
        "Alex: I'm still fuming about what",
        "happened at Greenwash. I had to cancel",
        "a whole order of peonies because of",
        "the contamination.",
      ],
    ],
    [
      "Be cautious, young trainer, for the Re-Learner Potion is potent and may have unintended consequences on tuxemon that have not learned many techniques yet.",
      [
        "Be cautious, young trainer, for the",
        "Re-Learner Potion is potent and may",
        "have unintended consequences on",
        "tuxemon that have not learned many",
        "techniques yet.",
      ],
    ],
    ["... ... ...\n I founded it\n\n here", ["... ... ...", "I founded it", "", "here"]],
  ])("wraps %j", (page, lines) => {
    expect(wrapLines(page)).toEqual(lines);
  });
});

describe("dialog box", () => {
  // The text area of each box in baseline/ui/dialog-box, plus where "Potion" starts in it.
  it.each<[DialogLayout, number, number]>([
    [{}, 158, 570],
    [{ place: "nowhere", across: "odd", down: "odd" }, 158, 570],
    [{ place: "topleft" }, 30, 30],
    [{ place: "top" }, 158, 30],
    [{ place: "topright" }, 286, 30],
    [{ place: "left" }, 30, 300],
    [{ place: "center" }, 158, 300],
    [{ place: "right" }, 286, 300],
    [{ place: "bottomleft" }, 30, 570],
    [{ place: "bottomright" }, 286, 570],
    [{ place: "center", across: "center", down: "center" }, 158 + 407, 300 + 47],
    [{ place: "left", across: "right", down: "bottom" }, 30 + 814, 300 + 95],
  ])("puts text of %j at %i,%i", (layout, x, y) => {
    const { drawn, dom, game, scale, textures } = windowStub();
    const box = new DialogBox(
      { add: { dom }, game, scale, textures } as unknown as Phaser.Scene,
      ["Potion"],
      layout,
    );
    box.start();
    for (let i = 0; i < 60; i++) box.update(FRAME, false);
    expect(drawn.find((d) => d.text === "P" && d.color !== SHADOW)).toMatchObject({ x, y });
  });

  it("draws a letter each 0.025 seconds, and spaces take no time", () => {
    const game = run("dialog", ["a b c d"]);
    game.step(OPEN);
    expect(game.text()).toBe("");
    game.step(5);
    expect(game.text()).toBe("abc");
  });

  it("completes a page on confirm, then goes to the next, then closes", () => {
    loadPO('msgid "two_pages"\nmsgstr "First page\\n Second page"\n');
    const game = run("translated_dialog", ["two_pages", "", "top"]);
    game.confirm(); // Still opening, so this does nothing.
    game.step(OPEN + 4);
    expect(game.text()).toBe("Fir");
    game.confirm();
    expect(game.text()).toBe("Firstpage");
    game.confirm();
    expect(game.text()).toBe("");
    game.confirm();
    expect(game.text()).toBe("Secondpage");
    expect(game.done()).toBe(false);
    game.confirm();
    expect(game.done()).toBe(true);
  });
});

describe("text that upstream cuts off", () => {
  /** Read all pages of a dialog. Fails if a letter is outside the text area. */
  function read(pages: string[], layout: DialogLayout, zoom: number): string[] {
    const { drawn, dom, game, scale, textures } = windowStub(zoom);
    const scene = { add: { dom }, game, scale, textures } as unknown as Phaser.Scene;
    const box = new DialogBox(scene, pages, layout);
    box.start();
    box.update(0.2, false);
    const shown: string[] = [];
    while (!box.isDone) {
      box.update(FRAME, true); // completes the page
      const letters = drawn.filter((d) => d.color !== SHADOW);
      const letter = 5 * zoom;
      const cut = letters.filter(
        ({ x, y, clip }) =>
          x < clip.x || y < clip.y || x + letter > clip.x + clip.w || y + letter > clip.y + clip.h,
      );
      // An `expect` for each page would take most of the time.
      if (cut.length > 0) expect.fail(`cut off: ${JSON.stringify(cut)} in ${pages.join("\n")}`);
      shown.push(letters.map((d) => d.text).join(""));
      box.update(FRAME, true);
    }
    return shown;
  }
  const words = (n: number) => Array.from({ length: n }, (_, i) => `${i}`.padStart(38, "x"));

  it.each<[string, number[], DialogLayout]>([
    ["four lines are one page", [4], {}],
    ["five lines are two", [4, 1], {}],
    ["nine lines are three", [4, 4, 1], {}],
    ["the wide lines of thin-border leave room for three", [3, 1], { style: "thin-border" }],
  ])("%s", (_name, sizes, layout) => {
    const lines = words(sizes.reduce((a, b) => a + b));
    const pages = sizes.map((size) => lines.splice(0, size).join(""));
    expect(read([words(sizes.reduce((a, b) => a + b)).join(" ")], layout, 5)).toEqual(pages);
  });

  it("does not show a page without text", () => {
    expect(read(["1\n2\n3\n4\n\n\n5\n\n"], {}, 5)).toEqual(["1234", "5"]);
  });

  it("shows each letter of each message, with the longest names", () => {
    const po = readFileSync("public/assets/l10n/en_US.po", "utf8");
    loadPO(po);
    const keys = [...po.matchAll(/^msgid "(.+)"$/gm)]
      .map((match) => match[1])
      .filter((key) => key !== "menu_alphabet"); // a keyboard, not a dialog
    expect(keys.length).toBeGreaterThan(4000);
    const longest = "W".repeat(15); // PLAYER_NAME_LIMIT upstream. Our own limit is 12.
    // Many keys have the same text.
    const texts = new Set(keys.map((key) => t(key).replace(/\$\{\{[^}]+\}\}/g, longest)));
    const wrong = [...texts].filter((text) => {
      const letters = text.replace(/\s/g, "");
      return (
        read(toPages(text), {}, 5).join("") !== letters ||
        read([text], { style: "thin-border" }, 5).join("") !== letters
      );
    });
    expect(wrong).toEqual([]);
  });
});

describe("choice menu", () => {
  const DOWN = 40;
  const UP = 38;
  const ESCAPE = 27;
  const open = (count: number) => {
    const options = Array.from({ length: count }, (_, i) => `row${i}`);
    const game = run("translated_dialog_choice", [options.join(":"), "answer"]);
    game.step(OPEN);
    return game;
  };
  const answer = () => session.player.gameVariables.get("answer");

  it("shows the options in capitals in the middle of the screen", () => {
    loadPO("");
    const game = run("translated_dialog_choice", ["yes:no", "answer"]);
    game.step(OPEN);
    // menu (567, 315), row at +1, text at +50,+10
    expect(game.letters()).toMatchObject([
      { text: "YES", x: 617, y: 326 },
      { text: "NO", x: 617, y: 371 },
    ]);
  });

  it.each([
    ["down", [DOWN], "row1"],
    ["up from the first goes to the last", [UP], "row4"],
    ["down from the last goes to the first", [UP, DOWN], "row0"],
  ])("moves the cursor: %s", (_name, codes, chosen) => {
    const game = open(5);
    for (const code of codes) game.hold(code, 2);
    game.confirm();
    expect(answer()).toBe(chosen);
  });

  it("repeats a held key after half a second", () => {
    const game = open(5);
    game.hold(DOWN, 29);
    game.hold(DOWN, 34); // once, and then on frames 32, 33 and 34
    game.confirm();
    expect(answer()).toBe("row0");
  });

  it("counts a tap in a slow frame once, also if Phaser sends it again", () => {
    const game = open(5);
    game.tapInSlowFrame(DOWN, 3);
    game.tapInSlowFrame(DOWN, 1);
    game.confirm();
    expect(answer()).toBe("row2");
  });

  it("takes the keys of a slow frame in their order", () => {
    const game = open(5);
    for (const key of [DOWN, SPACE, DOWN]) game.tapInSlowFrame(key, 1);
    game.confirm();
    expect(answer()).toBe("row1");
  });

  it("closes on cancel with no answer, and the event goes on", () => {
    const game = open(2);
    game.hold(ESCAPE, 1);
    expect(game.done()).toBe(true);
    expect(answer()).toBeUndefined();
  });

  it("scrolls a long list only as far as the cursor needs", () => {
    const game = open(20);
    const top = () => game.letters()[0].y;
    const start = top();
    for (let i = 0; i < 11; i++) game.hold(DOWN, 1);
    expect(top()).toBe(start);
    game.hold(DOWN, 1);
    expect(start - top()).toBe(9); // the 13th row, 585 pixels down in a view of 576
    game.hold(UP, 1);
    expect(start - top()).toBe(9);
  });
});
