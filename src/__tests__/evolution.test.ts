import { beforeEach, describe, expect, it, vi } from "vitest";
import { xpForLevel } from "../game/combat/formula";
import { ITEMS } from "../game/data/items";
import { TECHNIQUES } from "../game/data/techniques";
import { answerEvolution, evolutionQuestion } from "../game/event/actions/evolution";
import { createCondition } from "../game/event/registry";
import type { EventContext, EventDef } from "../game/event/types";
import { t } from "../game/i18n";
import { addItem, getItemCount } from "../game/item/inventory";
import { canUseItem, useItem } from "../game/item/use";
import { nextToEvolve } from "../game/model/evolution";
import { Monster } from "../game/model/Monster";
import { getStatus } from "../game/model/monsterRegistry";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import "../game/event/engine";
import { MemoryStorage } from "./_memoryStorage";

const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
});

function withParty(...party: [string, number][]): Monster[] {
  session.player.monsters = party.map(([slug, level]) => Monster.spawn(slug, level));
  return session.player.monsters;
}

/** As after a battle. */
function gainLevel(monster: Monster): void {
  monster.addXp(xpForLevel(monster.level + 1) - monster.totalXp);
  monster.hasNewLevel = true;
}

const wanted = () => nextToEvolve(session)?.evolving?.species;

describe("a monster that wins a level", () => {
  // baseline/monster/rockitten-to-rockat
  it.each([
    ["rockitten", 22, undefined],
    ["rockitten", 23, "rockat"],
    ["rockitten", 26, "rockat"], // it was past its level already, as in an old save
    ["cataspike", 8, "puparmor"],
    ["nut", 8, "bolt"],
    ["budaye", 60, undefined], // needs an item
  ])("%s from level %i asks for %s", (slug, level, species) => {
    const [monster] = withParty([slug, level]);
    expect(wanted()).toBeUndefined();
    gainLevel(monster);
    expect(wanted()).toBe(species);
  });

  it("is asked about again at the next level after a NO, and not before", () => {
    const [monster] = withParty(["rockitten", 23]);
    gainLevel(monster);
    answerEvolution(session, nextToEvolve(session)!, false);
    expect(monster.slug).toBe("rockitten");
    expect(wanted()).toBeUndefined();
    gainLevel(monster);
    expect(wanted()).toBe("rockat");
  });

  it("waits for its turn", () => {
    const [first, second] = withParty(["rockitten", 23], ["nut", 8]);
    gainLevel(first);
    gainLevel(second);
    answerEvolution(session, nextToEvolve(session)!, true);
    answerEvolution(session, nextToEvolve(session)!, true);
    expect([first.slug, second.slug]).toEqual(["rockat", "bolt"]);
    expect(nextToEvolve(session)).toBeUndefined();
  });
});

describe("the causes of an evolution", () => {
  const raised = (slug: string, change: (m: Monster) => void = () => {}, level = 5) => {
    const [monster] = withParty([slug, level]);
    change(monster);
    gainLevel(monster);
    return wanted();
  };

  it("are the gender and the place", () => {
    const vivipere = (gender: "male" | "female", level: number) =>
      raised("vivipere", (m) => (m.gender = gender), level);
    session.inside = false;
    expect(vivipere("female", 5)).toBeUndefined();
    expect(vivipere("female", 24)).toBe("viviteel");
    expect(vivipere("male", 24)).toBe("vivisource");
    session.inside = true;
    expect(vivipere("female", 5)).toBe("vivitrans");
    session.inside = false;
  });

  it("are the techniques and the element", () => {
    const vivipere = (change: (m: Monster) => void) =>
      raised("vivipere", (m) => {
        m.gender = "male";
        change(m);
      });
    session.inside = false;
    expect(vivipere(() => {})).toBeUndefined();
    expect(vivipere((m) => m.techniques.push(TECHNIQUES.salamander))).toBe("vivicinder");
    expect(vivipere((m) => (m.elements = ["wood"]))).toBe("viviphyta");
  });

  it.each([
    [300, 200, "bugnin"],
    [200, 300, "sumchon"],
    [300, 300, "gladiatorbug"],
  ])("are dodge %i and speed %i: %s", (dodge, speed, species) => {
    const [katacoon] = withParty(["katacoon", 12]);
    gainLevel(katacoon);
    Object.assign(katacoon, { dodge, speed });
    expect(wanted()).toBe(species);
  });

  it("are the monsters beside it", () => {
    const [duggot] = withParty(["duggot", 40]);
    gainLevel(duggot);
    expect(wanted()).toBeUndefined();
    session.player.monsters.push(Monster.spawn("tumbleworm", 5));
    gainLevel(duggot);
    expect(wanted()).toBe("breem");
  });
});

// baseline/ui/evolution, part keep. Upstream forgets the origin; we keep it.
it("an evolution keeps all but the kind", () => {
  const [monster] = withParty(["rockitten", 24]);
  monster.name = "RUFF";
  monster.bond = 3;
  monster.steps = 77;
  monster.acquire("gifted");
  monster.plague = "infected";
  monster.bond = 3;
  monster.ball = "tuxeball_candy";
  monster.acquiredOn = [2, 29];
  monster.currentHp = Math.round(monster.maxHp / 2);
  const { id, totalXp, traits, techniques, acquisition } = monster;
  monster.evolving = { species: "rockat" };
  answerEvolution(session, monster, true);

  expect(monster).toMatchObject({ slug: "rockat", name: "RUFF", level: 24, bond: 20, steps: 77 });
  expect(monster).toMatchObject({ id, totalXp, acquisition, plague: "infected" });
  expect(monster.traits).toEqual(traits);
  expect(monster.techniques).toEqual(techniques);
  expect(monster.currentHp / monster.maxHp).toBeCloseTo(0.5, 1);
  expect(getStatus(session.monsterRegistry, "rockat")).toBe("caught");

  saveGame(1, here);
  loadGame(1);
  const facts = { slug: "rockat", name: "RUFF", bond: 20, acquisition: "gifted" };
  expect(session.player.monsters[0]).toMatchObject(facts);
  expect(session.player.monsters[0]).toMatchObject({ ball: "tuxeball_candy", acquiredOn: [2, 29] });
  expect(wanted()).toBeUndefined();
});

it("a fainted monster stays fainted, and one without a name of its own gets the new one", () => {
  const [monster] = withParty(["nut", 9]);
  monster.currentHp = 0;
  monster.evolveInto("bolt");
  expect(monster).toMatchObject({ currentHp: 0, name: "Bolt" });
});

// baseline/item/lucky_bamboo. Upstream uses the item up also after a NO; we do not.
describe("an item that makes a monster evolve", () => {
  const bamboo = ITEMS.lucky_bamboo;

  it("is only for the kinds that need it", () => {
    const [budaye, rockitten] = withParty(["budaye", 5], ["rockitten", 30]);
    expect(canUseItem(bamboo, budaye)).toBe(true);
    expect(canUseItem(bamboo, rockitten)).toBe(false);
  });

  it.each([
    [true, "bamboon", 0],
    [false, "budaye", 1],
  ])("with the answer %s", (isYes, slug, left) => {
    const [budaye] = withParty(["budaye", 5]);
    const { inventory } = session.player;
    addItem(inventory, bamboo.slug);
    expect(useItem(bamboo, budaye, inventory)).toEqual({});
    expect(getItemCount(inventory, bamboo.slug)).toBe(1);
    answerEvolution(session, nextToEvolve(session)!, isYes);
    expect(budaye.slug).toBe(slug);
    expect(getItemCount(inventory, bamboo.slug)).toBe(left);
  });

  it("leads to the kind that it is meant for", () => {
    const reached = (item: string, slug: string) => {
      const [monster] = withParty([slug, 5]);
      useItem(ITEMS[item], monster, session.player.inventory);
      return monster.evolving!.species;
    };
    expect(reached("peace_lily", "budaye")).toBe("frondly");
    expect(reached("pyramidion", "pawsand")).toBe("rooksand");
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const first = reached("pyramidion", "memnomnom");
    random.mockReturnValue(0.99);
    const last = reached("pyramidion", "memnomnom");
    random.mockRestore();
    expect([first, last].sort()).toEqual(["mauai", "pyraminx"]);
  });
});

it.each([
  ["a new level", undefined, ""],
  ["an item", "lucky_bamboo", "The Lucky Bamboo will be used up.\n"],
  ["a fossil", "rhincus_fossil", "The Rhincus Fossil will be used up.\nThere is only one. "],
])("the question after %s", (_cause, item, warning) => {
  expect(evolutionQuestion(item)).toBe(warning + t("allow_evolution"));
});

it("counts the monsters of a stage", () => {
  withParty(["rockitten", 5], ["rockat", 25]);
  const test = (args: string) =>
    createCondition("check_party_parameter", args.split(",")).test(
      { session } as EventContext,
      {} as EventDef,
    );
  expect(test("player,stage,stage1,equals,1")).toBe(true);
  expect(test("player,stage,basic,greater_than,1")).toBe(false);
  expect(test("player,level,5,equals,1")).toBe(true);
});
