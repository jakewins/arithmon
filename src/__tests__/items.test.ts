import { afterEach, describe, expect, it, vi } from "vitest";
import { battleStat } from "../game/combat/formula";
import { CombatMachine } from "../game/combat/machine";
import { applyStatus } from "../game/combat/statusHandler";
import { ITEMS } from "../game/data/items";
import { getShop } from "../game/data/shops";
import { bagPages, battleBag, worldBag } from "../game/item/bag";
import type { Inventory } from "../game/item/inventory";
import { resalePrice } from "../game/item/shop";
import { applyItemResult, canUseItem, itemProblem, itemResult, useItem } from "../game/item/use";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS, type Traits } from "../game/model/traits";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";
import { drainEvents } from "./_combatTestHelpers";

function budaye(hp?: number): Monster {
  const monster = Monster.spawn("budaye", 20);
  monster.maxHp = 550;
  monster.currentHp = hp ?? 550;
  return monster;
}

function bagOfAll(slugs: string[]): Inventory {
  return new Map(slugs.map((slug) => [slug, 1]));
}

const HEALING = [
  // item, price, HP before and after of 550, whether it cures. From baseline/item/potion and revive.
  { slug: "potion", price: 50, from: 1, to: 51, cures: false },
  { slug: "super_potion", price: 100, from: 1, to: 101, cures: false },
  { slug: "mega_potion", price: 400, from: 1, to: 201, cures: false },
  { slug: "imperial_potion", price: 1000, from: 1, to: 501, cures: false },
  { slug: "cureall", price: 1500, from: 1, to: 550, cures: true },
  { slug: "restoration", price: 700, from: 1, to: 1, cures: true },
  { slug: "revive", price: 1500, from: 0, to: 20, cures: true },
];

describe("resalePrice", () => {
  // From baseline/item/revive B7 and B8, and upstream's db/economy/spyder_scoops.yaml.
  it.each([
    { shop: "spyder_cotton_scoop", item: "revive", pays: 20 },
    { shop: "spyder_cotton_scoop", item: "potion", pays: 5 },
    { shop: "spyder_cotton_scoop", item: "tuxeball", pays: 10 },
    { shop: "spyder_cotton_scoop", item: "miaow_milk", pays: 1000 },
    { shop: "spyder_cotton_tech", item: "revive", pays: 750 },
    { shop: "spyder_cotton_tech", item: "potion", pays: 25 },
    { shop: "spyder_cotton_tech", item: "tuxeball", pays: 50 },
    { shop: "spyder_cotton_tech", item: "tm_blossom", pays: 200 },
  ])("$shop pays $pays for $item", ({ shop, item, pays }) => {
    expect(resalePrice(getShop(shop)!, ITEMS[item])).toBe(pays);
  });
});

describe("healing items", () => {
  it.each(HEALING)(
    "$slug takes 550 max HP from $from to $to",
    ({ slug, price, from, to, cures }) => {
      const monster = budaye(from);
      applyStatus(monster, "poison");
      expect(ITEMS[slug].buyPrice).toBe(price);
      expect(canUseItem(ITEMS[slug], monster)).toBe(true);

      applyItemResult(monster, itemResult(ITEMS[slug], monster));

      expect(monster.currentHp).toBe(to);
      expect(monster.status === null).toBe(cures);
    },
  );

  it.each(HEALING)("$slug is refused at full HP, also with a status", ({ slug }) => {
    const monster = budaye();
    applyStatus(monster, "poison");
    expect(canUseItem(ITEMS[slug], monster)).toBe(false);
  });

  it("stops at the maximum", () => {
    expect(itemResult(ITEMS.potion, budaye(545)).currentHp).toBe(550);
  });

  it("only Revive helps a monster that fainted", () => {
    const usable = HEALING.filter(({ slug }) => canUseItem(ITEMS[slug], budaye(0)));
    expect(usable.map((h) => h.slug)).toEqual(["revive"]);
  });
});

describe("itemProblem", () => {
  const none = (name: string) => `${name} cannot be used on any of your Arithmon right now.`;

  it.each([
    ["potion", "overworld", none("Potion")],
    ["revive", "overworld", none("Revive")],
    // It is not for the world, but the party is checked first.
    ["tuxeball", "overworld", none("Arithball")],
    ["book_wishes", "overworld", "Book of Wishes cannot be used here!"],
    ["boost_ranged", "overworld", "Boost Ranged cannot be used here!"],
    ["boost_ranged", "combat", null],
    ["wood_berry", "combat", none("Wood Berry")],
    ["metal_berry", "combat", null],
    ["metal_berry", "overworld", "Metal Berry cannot be used here!"],
    ["tea", "overworld", null],
    ["raise_melee", "overworld", null],
    ["aardant", "overworld", null],
  ] as const)("%s in %s with a healthy party", (slug, place, problem) => {
    expect(itemProblem(ITEMS[slug], [budaye()], place)).toBe(problem);
  });

  it("is null as soon as the item helps one monster", () => {
    expect(itemProblem(ITEMS.potion, [budaye(), budaye(3)], "overworld")).toBeNull();
  });
});

describe("bag", () => {
  // The items and pages of baseline/ui/bag.
  const INVENTORY = bagOfAll([
    "tuxeball",
    "potion",
    "revive",
    "restoration",
    "cureall",
    "tea",
    "friendship_scroll",
    "book_wishes",
    "boost_ranged",
    "tm_blossom",
    "miaow_milk",
    "super_potion",
    "imperial_potion",
    "sledgehammer",
    "fishing_rod",
  ]);
  const names = (entries: { item: { name: string } }[]) => entries.map((e) => e.item.name);

  it("cuts pages of 11 without hidden items, then sorts each page", () => {
    expect(bagPages(worldBag(INVENTORY)).map(names)).toEqual([
      [
        "Cureall",
        "Potion",
        "Restoration",
        "Revive",
        "Super Potion",
        "Tea",
        "Arithball",
        "Book of Wishes",
        "Boost Ranged",
        "Miaow Milk",
        "TM: Blossom",
      ],
      ["Imperial Potion", "Fishing Rod", "Sledgehammer"],
    ]);
  });

  it("has one empty page if there is nothing to show", () => {
    expect(bagPages(worldBag(bagOfAll(["friendship_scroll", "not_an_item"])))).toEqual([[]]);
  });

  it.each([
    {
      name: "healthy party",
      hp: 550,
      enemy: "budaye",
      wild: true,
      seen: ["Arithball", "Boost Ranged"],
    },
    { name: "trainer", hp: 550, enemy: "budaye", wild: false, seen: ["Boost Ranged"] },
    { name: "threat", hp: 550, enemy: "agnsher", wild: true, seen: ["Boost Ranged"] },
    {
      name: "hurt monster",
      hp: 5,
      enemy: "budaye",
      wild: true,
      seen: [
        "Cureall",
        "Imperial Potion",
        "Potion",
        "Restoration",
        "Super Potion",
        "Arithball",
        "Boost Ranged",
      ],
    },
    {
      name: "fainted monster",
      hp: 0,
      enemy: "budaye",
      wild: false,
      seen: ["Revive", "Boost Ranged"],
    },
  ])("lists what can be used in a battle: $name", ({ hp, enemy, wild, seen }) => {
    const entries = battleBag(INVENTORY, [budaye(hp)], Monster.spawn(enemy, 5), wild);
    expect(names(bagPages(entries)[0])).toEqual(seen);
  });
});

describe("items in a battle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function start(party: Monster[], inventory: Inventory): CombatMachine {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const machine = new CombatMachine(party[0], Monster.spawn("budaye", 5), party, inventory);
    machine.playerName = "Red";
    machine.intro();
    return machine;
  }

  it("heals a monster on the bench, takes the item and costs the turn", () => {
    const party = [budaye(), budaye(1)];
    const inventory: Inventory = new Map([["potion", 2]]);
    const machine = start(party, inventory);

    const events = machine.submitAction({ type: "item", itemSlug: "potion", targetIndex: 1 });
    expect(party[1].currentHp).toBe(1);
    drainEvents(events);

    expect(events.map((e) => e.message).slice(0, 2)).toEqual(["Red used Potion!", "It worked!"]);
    expect(events.map((e) => e.type)).toContain("enemy_attack");
    expect(party[1].currentHp).toBe(51);
    expect(inventory.get("potion")).toBe(1);
    expect(machine.darkPower).toBe(machine.maxDarkPower);
    expect(machine.state).toBe("DECISION");
  });

  it("the cured poison does no damage at the end of the turn", () => {
    const party = [budaye(500)];
    applyStatus(party[0], "poison");
    const machine = start(party, new Map([["cureall", 1]]));

    const events = machine.submitAction({ type: "item", itemSlug: "cureall", targetIndex: 0 });
    expect(party[0].status?.slug).toBe("poison");
    drainEvents(events);

    expect(events.map((e) => e.type)).not.toContain("status");
    expect(party[0].status).toBeNull();
  });

  const use = (machine: CombatMachine, itemSlug: string) => {
    const events = machine.submitAction({ type: "item", itemSlug, targetIndex: 0 });
    drainEvents(events);
    return events.map((e) => e.message).slice(0, 2);
  };

  // baseline/item/wood_berry.
  it("a berry gives one new type until the battle ends", () => {
    const rockitten = Monster.spawn("rockitten", 80);
    const inventory: Inventory = new Map([
      ["wood_berry", 2],
      ["metal_berry", 1],
    ]);
    const machine = start([rockitten, Monster.spawn("nut", 80)], inventory);
    expect(use(machine, "wood_berry")).toEqual(["Red used Wood Berry!", "It worked!"]);
    expect(rockitten.elements).toEqual(["wood"]);
    expect(use(machine, "wood_berry")).toEqual([]);
    for (const partyIndex of [1, 0]) {
      drainEvents(machine.submitAction({ type: "swap", partyIndex }));
      expect(rockitten.elements).toEqual(["wood"]);
    }
    use(machine, "metal_berry");
    expect(rockitten.elements).toEqual(["metal"]);
    expect([...inventory]).toEqual([["wood_berry", 1]]);
    machine.leaveBattle();
    expect(rockitten.elements).toEqual(["earth"]);
  });

  // By decision, it does what its text says: baseline/item/boost_ranged, "Ours by design".
  it("Boost Ranged gives one monster 20% more Ranged until the battle ends", () => {
    const [monster, helper] = [Monster.spawn("rockitten", 80), Monster.spawn("nut", 80)];
    const { ranged } = monster;
    const inventory: Inventory = new Map([["boost_ranged", 2]]);
    const machine = start([monster, helper], inventory);
    const boosted = ranged + Math.floor(ranged * 0.2);
    expect(use(machine, "boost_ranged")).toEqual(["Red used Boost Ranged!", "It worked!"]);
    expect(battleStat(monster, "ranged")).toBe(boosted);
    expect(battleStat(monster, "melee")).toBe(monster.melee);
    for (const partyIndex of [1, 0]) {
      drainEvents(machine.submitAction({ type: "swap", partyIndex }));
      expect(battleStat(monster, "ranged")).toBe(boosted);
      expect(battleStat(helper, "ranged")).toBe(helper.ranged);
    }
    use(machine, "boost_ranged");
    expect(battleStat(monster, "ranged")).toBe(boosted);
    machine.leaveBattle();
    expect(battleStat(monster, "ranged")).toBe(ranged);
  });

  it.each(["potion", "revive", "wood_berry"])("refuses %s on a healthy monster", (itemSlug) => {
    const inventory: Inventory = new Map([[itemSlug, 1]]);
    const machine = start([budaye()], inventory);

    expect(machine.submitAction({ type: "item", itemSlug, targetIndex: 0 })).toEqual([]);

    expect(inventory.get(itemSlug)).toBe(1);
    expect(machine.state).toBe("DECISION");
  });
});

// baseline/item/raise_melee, with the random part and tastes of upstream's monsters there.
describe("Raise Melee", () => {
  const withMelee = (part: number, tastes: Partial<Traits> = {}): Traits => ({
    ...PLAIN_TRAITS,
    ...tastes,
    individual: { ...PLAIN_TRAITS.individual, melee: part },
  });
  const raise = (monster: Monster, times = 1) =>
    Array.from({ length: times }, () => {
      const bag: Inventory = new Map([["raise_melee", 1]]);
      expect(useItem(ITEMS.raise_melee, monster, bag)).toEqual({ message: "It worked!" });
      expect(bag.size).toBe(0);
      return monster.melee;
    });

  it("adds 5% of what it is now, keeps that at later levels, and changes nothing else", () => {
    const monster = Monster.spawn("rockitten", 20, withMelee(11));
    const { maxHp, armor, dodge, ranged, speed } = monster;
    expect(monster.melee).toBe(227);
    expect(raise(monster, 3)).toEqual([238, 249, 261]);
    expect(monster).toMatchObject({ maxHp, armor, dodge, ranged, speed, currentHp: maxHp });
    monster.addXp(9000);
    expect([monster.level, monster.melee]).toEqual([25, 301]);
  });

  it("counts before the tastes", () => {
    const monster = Monster.spawn("rockitten", 25, withMelee(11, { warm: "salty" }));
    monster.setRaised({ melee: 34 });
    expect(monster.melee).toBe(331);
    expect(raise(monster)).toEqual([349]);
  });

  // Upstream loses it in an evolution. Ours keeps it, by decision.
  it("stays in a save and after an evolution, as the number that the item gave", () => {
    vi.stubGlobal("localStorage", new MemoryStorage());
    resetGame();
    const monster = Monster.spawn("rockitten", 24, withMelee(11));
    raise(monster);
    session.player.monsters = [monster];
    saveGame(1, { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" });
    resetGame();
    loadGame(1);
    const [loaded] = session.player.monsters;
    expect(loaded.melee).toBe(monster.melee);
    const raised = loaded.raised.melee!;
    expect(raised).toBeGreaterThan(0);
    loaded.evolveInto("rockat");
    expect(loaded.melee).toBe(259 + raised);
    vi.unstubAllGlobals();
  });
});

// baseline/item/tea.
describe("a tea", () => {
  it.each([
    { tea: "tea", slug: "budaye", level: 20, after: 20, xp: 8125 },
    { tea: "tea", slug: "rockitten", level: 5, after: 6, xp: 216 },
    { tea: "mystery_tea", slug: "nut", level: 8, after: 10, xp: 1000 },
    { tea: "imperial_tea", slug: "budaye", level: 20, after: 22, xp: 10648 },
  ])("$tea takes $slug from level $level to $after", ({ tea, slug, level, after, xp }) => {
    const monster = Monster.spawn(slug, level);
    monster.currentHp = 7;
    const bag: Inventory = new Map([[tea, 2]]);
    const { message, levelUp } = useItem(ITEMS[tea], monster, bag);
    expect(message).toBeUndefined();
    expect(levelUp?.endLevel).toBe(after === level ? undefined : after);
    expect(monster).toMatchObject({ level: after, totalXp: xp, currentHp: 7 });
    expect(monster.hasNewLevel).toBe(after > level);
    expect(bag.get(tea)).toBe(1);
  });

  it("is also for a monster that fainted, and it stays so", () => {
    const monster = Monster.spawn("rockitten", 5);
    monster.currentHp = 0;
    expect(canUseItem(ITEMS.tea, monster)).toBe(true);
    useItem(ITEMS.tea, monster, new Map([["tea", 1]]));
    expect([monster.level, monster.fainted]).toEqual([6, true]);
  });
});

describe("item data", () => {
  it("every special ball is an Arithball in the bag's terms", () => {
    const balls = Object.values(ITEMS).filter((i) => i.effects.some((e) => e.type === "capture"));
    expect(balls).toHaveLength(8);
    expect(balls.every((b) => b.throwable && b.consumable && b.usableIn[0] === "combat")).toBe(
      true,
    );
  });
});
