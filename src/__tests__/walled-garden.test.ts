import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createCondition } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";
import { leaveWalledGarden } from "../game/world/rescue";

beforeEach(() => {
  resetSession();
  session.player.monsters = [Monster.spawn("rockitten", 50)];
});

const events = loadEventsFromYaml(
  readFileSync("public/assets/events/spyder_timber_walledgarden2.yaml", "utf8"),
);

/** Which of the two last scenes starts for a player on this tile. */
function lastScene([tileX, tileY]: number[], people: string[] = []): string[] {
  const ctx = {
    session,
    variables: session.player.gameVariables,
    npcs: new Map(people.map((slug) => [slug, {}])),
    player: { tileX, tileY, facing: "up" },
  } as unknown as EventContext;
  return events
    .filter(({ name }) => ["Talk midas", "Talk Billie"].includes(name))
    .filter((event) =>
      event.conditions.every(
        ({ operator, type, args }) =>
          createCondition(type, args).test(ctx, event) === (operator === "is"),
      ),
    )
    .map(({ name }) => name);
}

const win = (name: string) =>
  session.battleResults.push({ opponent: `spyder_walled_${name}`, outcome: "won" });
const note = (variable: string) => session.player.gameVariables.set(variable, "yes");

// baseline/battle/spyder_walled_midas and baseline/event/billies-last-words
describe("the last two scenes", () => {
  it.each([
    ["musa", "augustus", [4, 8]],
    ["augustus", "musa", [11, 8]],
  ])("Midas comes after %s and then the last words of %s", (first, last, at) => {
    win(first);
    note(`walled${first}`);
    win(last);
    expect(lastScene(at)).toEqual([]);
    note(`walled${last}`);
    expect(lastScene(at)).toEqual(["Talk midas"]);
    session.player.monsters[0].currentHp = 0;
    expect(lastScene(at)).toEqual([]);
  });

  it("Billie comes once, when Midas has walked out", () => {
    for (const name of ["musa", "augustus", "midas"]) {
      win(name);
      note(`walled${name}`);
    }
    expect(lastScene([7, 19], ["spyder_walled_midas"])).toEqual([]);
    expect(lastScene([7, 19])).toEqual(["Talk Billie"]);
    note("walledbillie");
    expect(lastScene([7, 19])).toEqual([]);
  });

  it.each([
    [2, 19],
    [13, 18],
  ])("nobody comes to a player in a bedroom, where no way leads: %i,%i", (x, y) => {
    for (const name of ["musa", "augustus"]) note(`walled${name}`);
    expect(lastScene([x, y])).toEqual([]);
    note("walledmidas");
    expect(lastScene([x, y])).toEqual([]);
  });
});

describe("a save in the garden or behind its doorman", () => {
  it.each([
    ["spyder_timber_walledgarden1", 7, 5, [], false],
    ["spyder_timber_walledgarden2", 7, 19, ["surfboard"], false],
    ["spyder_timber_walledgarden2", 7, 19, ["gold_pass"], false],
    ["spyder_timber_walledgarden2", 7, 19, ["gold_pass", "surfboard"], true],
    ["spyder_timber_town", 31, 8, ["surfboard"], false],
    ["spyder_timber_town", 33, 14, ["surfboard"], false],
    ["spyder_timber_town", 31, 8, ["gold_pass", "surfboard"], true],
    ["spyder_timber_town", 33, 15, ["surfboard"], true],
  ])("%s %i,%i with %j stays: %s", (mapKey, tileX, tileY, items, stays) => {
    for (const item of items) session.player.inventory.set(item, 1);
    const saved = { mapKey, tileX, tileY, facing: "up" };
    const bank = { mapKey: "spyder_timber_town", tileX: 31, tileY: 24 };
    expect(leaveWalledGarden(saved, session)).toMatchObject(stays ? saved : bank);
  });
});
