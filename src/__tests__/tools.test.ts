import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import "../game/event/engine";
import { getEncounterTable, rollStep } from "../game/data/encounters";
import { ITEMS } from "../game/data/items";
import { TECHNIQUES } from "../game/data/techniques";
import { battleBag } from "../game/item/bag";
import { toolActions, toolProblem, type FacingTile } from "../game/item/tool";
import { Monster } from "../game/model/Monster";
import { buildCollision, canStep, openObstacle, type TiledMap } from "../game/world/collision";

const BOULDER = { slug: "spyder_boulder", spritesheet: "boulder" };
const LOG = { slug: "spyder_log", spritesheet: "log" };
const readMap = (name: string) =>
  JSON.parse(readFileSync(`public/assets/maps/${name}.json`, "utf8")) as TiledMap;

describe("tools", () => {
  // baseline/item/sledgehammer B2, baseline/item/fishing_rod B7 and B8.
  it.each([
    ["sledgehammer", { character: BOULDER, isWater: false }, null],
    ["sledgehammer", { character: LOG, isWater: false }, "Sledgehammer cannot be used here!"],
    ["sledgehammer", { isWater: true }, "Sledgehammer cannot be used here!"],
    ["fishing_rod", { isWater: true }, null],
    ["fishing_rod", { character: BOULDER, isWater: false }, "Fishing Rod cannot be used here!"],
  ] satisfies [string, FacingTile, string | null][])(
    "%s before %o: %s",
    (slug, facing, problem) => {
      expect(toolProblem(ITEMS[slug], facing)).toBe(problem);
    },
  );

  it("the sledgehammer sets the variable that keeps the boulder away", () => {
    const actions = toolActions(ITEMS.sledgehammer, { character: BOULDER, isWater: false });
    expect(actions.map(({ type, args }) => `${type} ${args.join()}`)).toEqual([
      "remove_npc spyder_boulder",
      "set_variable spyder_boulder:remove_entity",
      "translated_dialog spyder_successful_boulder",
    ]);
  });

  it("are not in the bag in a battle", () => {
    const bag = new Map([
      ["sledgehammer", 1],
      ["fishing_rod", 1],
    ]);
    const party = [Monster.spawn("budaye", 5)];
    expect(battleBag(bag, party, Monster.spawn("nut", 5), true)).toEqual([]);
  });
});

describe("the fishing rod's table", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // baseline/item/fishing_rod B4 and B6.
  it("has upstream's 14 monsters, all able to fight", () => {
    const table = getEncounterTable("fishing_rod")!;
    const total = table.reduce((sum, { weight }) => sum + weight, 0);
    const shares = table.map(({ weight }) => Math.round((1000 * weight) / total) / 10);
    expect(shares.filter((share) => share === 8.1)).toHaveLength(11);
    expect(shares.filter((share) => share === 3.5)).toHaveLength(3);
    for (const { slug, minLevel, maxLevel, expModifier } of table) {
      expect([minLevel, maxLevel, expModifier]).toEqual([5, 15, 2]);
      const known = Monster.spawn(slug, minLevel).techniques.filter((t) => t.slug in TECHNIQUES);
      expect(known, slug).not.toEqual([]);
    }
  });

  it("gives a monster 60 times in 100, by day and by night", () => {
    const table = getEncounterTable("fishing_rod")!;
    for (const daytime of [true, false]) {
      expect(rollStep(table, 60, daytime, () => 0.59)).not.toBeNull();
      expect(rollStep(table, 60, daytime, () => 0.61)).toBeNull();
    }
  });
});

describe("obstacles", () => {
  // baseline/mechanic/obstacles B1 and B2: a tile, and the way onto it from the side.
  it.each([
    ["spyder_dragonscave", "drokoro", 12, 17, 2, 4],
    ["spyder_dryadsgrove", "volcoli", 6, 7, 18, 19],
    ["spyder_omnichannel1", "screen", 7, 8, 17, 18],
    ["spyder_candy_hospital3", "screen", 5, 6, 14, 14],
  ])("%s: remove_collision %s opens its tiles", (map, name, left, right, top, bottom) => {
    const collision = buildCollision(readMap(map));
    const steps = () => {
      let open = 0;
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          if (collision.regions.get(`${x},${y}`)?.key !== name) continue;
          if (canStep(collision, { x, y: y + 1 }, "up")) open++;
          if (canStep(collision, { x, y: y - 1 }, "down")) open++;
        }
      }
      return open;
    };
    expect(steps()).toBe(0);
    openObstacle(collision, "another name");
    expect(steps()).toBe(0);
    openObstacle(collision, name);
    expect(steps()).toBeGreaterThan(0);
  });
});
