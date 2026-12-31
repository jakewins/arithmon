import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEventsFromYaml } from "../game/event/loader";
import type { Direction } from "../game/event/types";
import { waysBack } from "../game/world/rescue";
import { WalkKeys } from "../game/world/walkKeys";

/** The keys of one map. As in Phaser they are up at first. */
function newKeys(...down: string[]) {
  const key = (name: string) => ({ isDown: down.includes(name), isUp: !down.includes(name) });
  return {
    up: key("up"),
    down: key("down"),
    left: key("left"),
    right: key("right"),
    shift: key("shift"),
  };
}

describe("WalkKeys", () => {
  it("keeps the keys down that were down before the door", () => {
    const after = newKeys();
    const keys = new WalkKeys(after, new WalkKeys(newKeys("right", "shift")));
    expect(keys.readArrows()).toEqual(["right"]);
    expect(keys.isRunning).toBe(true);
    expect(after.right.isUp).toBe(false);
    after.right.isDown = false; // It comes up during the fade.
    expect(keys.readArrows()).toEqual([]);
  });

  it("starts with all keys up without a door", () => {
    expect(new WalkKeys(newKeys()).readArrows()).toEqual([]);
  });

  it("takes the keys for up when the window loses the focus", () => {
    const keys = new WalkKeys(newKeys("right", "shift"));
    keys.release();
    expect(keys.readArrows()).toEqual([]);
    expect(keys.isRunning).toBe(false);
  });

  it("ignores a spent key until the next press, also through a door", () => {
    const before = new WalkKeys(newKeys("up"));
    before.spend(["up", "left"]);
    const after = newKeys();
    const keys = new WalkKeys(after, before);
    expect(keys.readArrows()).toEqual([]);
    after.left.isDown = true; // It was up when it was spent.
    expect(keys.readArrows()).toEqual(["left"]);
    after.up.isDown = false;
    keys.readArrows();
    after.up.isDown = true;
    expect(keys.readArrows()).toEqual(["up", "left"]);
  });
});

describe("waysBack", () => {
  it.each<[string, string, number, number, Direction, Direction[]]>([
    ["out of the café", "spyder_cotton_town", 31, 17, "down", ["up"]],
    [
      "into Cotton Tunnel, where the player turns round",
      "spyder_cotton_tunnel",
      35,
      3,
      "down",
      ["up"],
    ],
    [
      "out of Cotton Tunnel, with its door in front",
      "spyder_cotton_town",
      2,
      36,
      "up",
      ["up", "down"],
    ],
    ["up the stairs, which are beside the player", "spyder_bedroom", 8, 2, "down", ["up", "left"]],
    [
      "onto Route 2, beside a door that opens to the left only",
      "spyder_route2",
      0,
      8,
      "right",
      ["left"],
    ],
  ])("%s", (_, map, x, y, facing, expected) => {
    const file = join(__dirname, `../../public/assets/events/${map}.yaml`);
    const events = loadEventsFromYaml(readFileSync(file, "utf-8"));
    expect(waysBack(events, { x, y }, facing)).toEqual(expected);
  });
});
