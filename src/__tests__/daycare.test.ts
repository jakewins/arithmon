import { beforeEach, expect, it } from "vitest";
import { TECHNIQUES } from "../game/data/techniques";
import { DAYCARE, DAYCARE_LIMIT } from "../game/model/daycare";
import { nextToEvolve } from "../game/model/evolution";
import { createKennel } from "../game/model/kennels";
import { Monster } from "../game/model/Monster";
import { countStep } from "../game/model/steps";
import { withTooManyTechniques } from "../game/model/party";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";
import "./_windowStub";

const here = { mapKey: "spyder_paper_daycare", tileX: 3, tileY: 7, facing: "up" };

const inCare = () => session.kennels[DAYCARE].monsters;

function leave(...monsters: Monster[]): void {
  inCare().push(...monsters);
}

function walk(tiles: number): void {
  for (let i = 0; i < tiles; i++) countStep(session);
}

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
  createKennel(session.kennels, DAYCARE, false, DAYCARE_LIMIT);
  session.player.monsters = [Monster.spawn("nut", 5)];
  session.player.money = 2000;
});

// The rule and the numbers of baseline/ui/daycare B11: 0.25 EXP a step, two steps to a tile, $1 for each EXP.
it.each([
  ["one", ["rockat"], 2000, 200, [8100], 1900],
  ["two, each for its own money", ["rockat", "propellercat"], 2000, 200, [8100, 8100], 1800],
  ["until the money is gone", ["rockat", "propellercat"], 5, 200, [8003, 8002], 0],
  ["an odd number of tiles", ["rockat"], 2000, 5, [8002], 1998],
])("trains %s", (_, slugs, money, tiles, xp, left) => {
  leave(...slugs.map((slug) => Monster.spawn(slug, 20)));
  session.player.money = money;
  walk(tiles);
  expect(inCare().map((m) => m.totalXp)).toEqual(xp);
  expect(session.player.money).toBe(left);
});

it("takes a Rockat of level 20 to 21 in 2522 tiles", () => {
  leave(Monster.spawn("rockat", 20));
  walk(2520);
  expect(inCare()[0].level).toBe(20);
  walk(2);
  expect(inCare()[0].level).toBe(21);
  expect(session.player.money).toBe(2000 - 1261);
});

it("takes no money at the highest level", () => {
  leave(Monster.spawn("rockat", 100));
  walk(100);
  expect(session.player.money).toBe(2000);
});

it("loses no technique, and asks for a fifth and an evolution after a save too", () => {
  // Perfect Cut comes at level 10, and Weavifly at 12.
  const monster = Monster.spawn("puparmor", 9);
  const others = Object.values(TECHNIQUES).filter(({ slug }) => slug !== "perfectCut");
  monster.techniques = others.slice(0, 4);
  leave(monster);
  walk(2 * (12 ** 3 - 9 ** 3));
  saveGame(1, here);
  expect(loadGame(1)).toBe(true);

  const { monsters } = session.player;
  monsters.push(...inCare().splice(0));
  expect(monsters[1].techniques).toHaveLength(5);
  expect(withTooManyTechniques(monsters)).toBe(monsters[1]);
  expect(nextToEvolve(session)?.evolving).toEqual({ species: "weavifly" });
});

it("asks for no evolution twice", () => {
  leave(Monster.spawn("puparmor", 11));
  walk(2 * (13 ** 3 - 11 ** 3));
  const [monster] = inCare().splice(0);
  session.player.monsters.push(monster);
  expect(nextToEvolve(session)).toBe(monster);
  monster.evolving = null; // The player said no.
  expect(nextToEvolve(session)).toBeUndefined();
});

it.each([{}, null, { monsters: null }, { monsters: "x" }])(
  "loads a save with a damaged box, and keeps the others: %j",
  (box) => {
    leave(Monster.spawn("rockat", 20));
    saveGame(1, here);
    const data = JSON.parse(localStorage.getItem("arithmon_save")!);
    localStorage.setItem(
      "arithmon_save",
      JSON.stringify({ ...data, kennels: { Kennel: data.kennels[DAYCARE], [DAYCARE]: box } }),
    );
    expect(loadGame(1)).toBe(true);
    expect(session.player.monsters.map(({ slug }) => slug)).toEqual(["nut"]);
    expect(session.kennels.Kennel.monsters.map(({ slug }) => slug)).toEqual(["rockat"]);
    walk(2);
  },
);

it("does not ask for an evolution without a new level", () => {
  leave(Monster.spawn("puparmor", 20));
  walk(2);
  session.player.monsters.push(...inCare().splice(0));
  expect(nextToEvolve(session)).toBeUndefined();
});

it("keeps all of a monster in a save", () => {
  const monster = Monster.spawn("rockat", 20);
  monster.name = "Mimi";
  monster.currentHp = 7;
  monster.setRaised({ melee: 9 });
  monster.owner = "spyder_routed_boy";
  monster.ball = "tuxeball_candy";
  monster.acquiredOn = [3, 14];
  monster.acquire("rescued");
  monster.plague = "inoculated";
  monster.steps = 321;
  leave(monster);
  walk(3);
  saveGame(2, here);
  const before: Partial<Monster> = { ...inCare()[0] };
  delete (before as { id?: string }).id;
  resetGame();
  expect(loadGame(2)).toBe(true);
  expect(inCare()[0]).toMatchObject(before);
  expect(session.kennels[DAYCARE]).toMatchObject({ visible: false, limit: DAYCARE_LIMIT });
});
