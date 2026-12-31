import { beforeEach, describe, expect, it } from "vitest";
import { MONSTERS, type Gender } from "../game/data/monsters";
import { TECHNIQUES } from "../game/data/techniques";
import { DAYCARE, DAYCARE_LIMIT } from "../game/model/daycare";
import { nextToEvolve } from "../game/model/evolution";
import { createKennel } from "../game/model/kennels";
import { Monster } from "../game/model/Monster";
import { countStep } from "../game/model/steps";
import { isPair, isRude, makeNewborn, mixNames, TILES_FOR_NEWBORN } from "../game/model/newborn";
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

describe("a newborn", () => {
  function parent(slug: string, level: number, gender: Gender): Monster {
    const monster = Monster.spawn(slug, level);
    monster.gender = gender;
    return monster;
  }

  it.each<[Gender[], number | undefined]>([
    [["male", "female"], 100],
    [["female", "male"], 100],
    [["male", "male"], undefined],
    [["male", "neuter"], undefined],
    [["male"], undefined],
  ])("of %s: %s tiles count", (genders, counted) => {
    leave(...genders.map((gender) => parent("rockat", 20, gender)));
    walk(100);
    saveGame(1, here);
    expect(loadGame(1)).toBe(true);
    expect(session.kennels[DAYCARE].pairTiles).toBe(counted);
  });

  it("needs 5000 tiles, also without money, and its parents grow as all others", () => {
    leave(parent("rockat", 20, "male"), parent("propellercat", 20, "female"));
    session.player.money = 100;
    walk(4999);
    expect(session.kennels[DAYCARE].pairTiles).toBeLessThan(TILES_FOR_NEWBORN);
    walk(2);
    expect(session.kennels[DAYCARE].pairTiles).toBe(TILES_FOR_NEWBORN);
    expect(inCare().map((m) => m.totalXp)).toEqual([8050, 8050]);
  });

  // baseline/ui/daycare B17.
  it("is as upstream's, and its parents stay as they were", () => {
    const pair = [parent("rockat", 20, "male"), parent("propellercat", 24, "female")];
    const before = structuredClone(pair.map((m) => ({ ...m })));
    for (let i = 0; i < 200; i++) {
      const child = makeNewborn(pair);
      expect(child).toMatchObject({
        slug: "rockitten",
        name: "Rockaercat",
        level: 22,
        acquisition: "bred",
        bond: 40,
        plague: null,
        currentHp: child.maxHp,
      });
      const known = child.techniques.map(({ slug }) => slug);
      expect(new Set(known).size).toBe(known.length);
      const own = new Set(Monster.spawn("rockitten", 22).techniques.map(({ slug }) => slug));
      const learned = known.filter((slug) => !own.has(slug));
      expect(learned.length).toBeLessThanOrEqual(1);
      for (const slug of learned) expect(pair[0].techniques.map((t) => t.slug)).toContain(slug);
    }
    expect(pair).toEqual(before.map((m) => expect.objectContaining(m)));
  });

  it("comes from every pair that Granny takes", () => {
    const kinds = Object.values(MONSTERS).filter(({ stage }) => stage !== "basic");
    const mothers = kinds.filter(({ genders }) => genders.includes("female"));
    for (const father of kinds.filter(({ genders }) => genders.includes("male"))) {
      const mother = mothers[Math.floor(Math.random() * mothers.length)];
      const pair = [parent(father.slug, 30, "male"), parent(mother.slug, 41, "female")];
      expect(isPair(pair)).toBe(true);
      const child = makeNewborn(pair);
      expect(MONSTERS[child.slug].evolvesFrom).toEqual([]);
      expect(child.name.length).toBeLessThanOrEqual(15);
      expect(child.techniques.length).toBeGreaterThan(0);
    }
  });

  // All but the last are upstream's. It does not cut a long name.
  it.each([
    ["Rockat", "Propellercat", "Rockaercat"],
    ["Mk01 Gamma", "Blasdoor", "Mk01 gaor"],
    ["Ferricran", "Sapsnap", "Feriapsnap"],
    ["abcdefghijklmno", "opqrstuvwxyzabc", "Abcdefghiuvwxyz"],
  ])("of %s and %s is %s", (first, second, name) => expect(mixNames(first, second)).toBe(name));

  // Found by reading the names of all pairs.
  it("keeps the name of its kind if the mixed one is rude", () => {
    const pair = [parent("coppi", 20, "male"), parent("tigrock", 20, "female")];
    pair[0].maxHp = 999;
    const child = makeNewborn(pair);
    expect(mixNames(pair[0].name, pair[1].name)).toBe("Cock");
    expect(child.name).toBe(MONSTERS[child.slug].name);
  });

  it.each([
    [true, "Cock Spycock Volcock Tikoch Crapi Crapod Crapsnap Shagon Shat Shart Tsushitel Sheitan"],
    [true, "Fock Fokilus Coitel Coumchon Cardicran Coaldiki Ruptitel Anushock Nudieye Nuditron"],
    [true, "Woankus Heroin Pupaedilo Ninjapi Agnignon Spicran Spiki Katard Wopi Dandyidi"],
    [true, "Bitch Rabitch Pupaki Lolito Nudickheye Propenis Hamporn8r"],
    [false, "Bearlolith Pishimi Cardic"],
    [false, "Rockaercat Boercat Heroine Shetoise Tigrock Cataspike Cochini Bamboard Sharpfin"],
    [false, "Parapi Agnigon Knighter Dragaylion Baobab Snowrilock Cardinale Crack Apeonquak"],
  ])("rude: %s for %s", (expected, names) => {
    expect(names.split(" ").filter((name) => isRude(name) !== expected)).toEqual([]);
  });
});
