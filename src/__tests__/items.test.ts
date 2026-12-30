import { afterEach, describe, expect, it, vi } from "vitest";
import { CombatMachine } from "../game/combat/machine";
import { applyStatus } from "../game/combat/statusHandler";
import { ITEMS } from "../game/data/items";
import { getShop } from "../game/data/shops";
import { bagPages, battleBag, worldBag } from "../game/item/bag";
import type { Inventory } from "../game/item/inventory";
import { resalePrice } from "../game/item/shop";
import { applyItemResult, canUseItem, itemProblem, itemResult } from "../game/item/use";
import { Monster } from "../game/model/Monster";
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
      applyStatus(monster, "poisoned");
      expect(ITEMS[slug].buyPrice).toBe(price);
      expect(canUseItem(ITEMS[slug], monster)).toBe(true);

      applyItemResult(monster, itemResult(ITEMS[slug], monster));

      expect(monster.currentHp).toBe(to);
      expect(monster.status).toHaveLength(cures ? 0 : 1);
    },
  );

  it.each(HEALING)("$slug is refused at full HP, also with a status", ({ slug }) => {
    const monster = budaye();
    applyStatus(monster, "poisoned");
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
  const none = (name: string) => `${name} cannot be used on any of your Tuxemon right now.`;

  it.each([
    ["potion", "overworld", none("Potion")],
    ["revive", "overworld", none("Revive")],
    // It is not for the world, but the party is checked first.
    ["tuxeball", "overworld", none("Tuxeball")],
    ["book_wishes", "overworld", "Book of Wishes cannot be used here!"],
    ["boost_ranged", "overworld", "Boost Ranged cannot be used here!"],
    ["boost_ranged", "combat", "Boost Ranged has no effect yet."],
    ["miaow_milk", "overworld", "Miaow Milk has no effect yet."],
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
        "Book of Wishes",
        "Boost Ranged",
        "Miaow Milk",
        "TM: Blossom",
        "Tuxeball",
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
      seen: ["Boost Ranged", "Tuxeball"],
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
        "Boost Ranged",
        "Tuxeball",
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
    applyStatus(party[0], "poisoned");
    const machine = start(party, new Map([["cureall", 1]]));

    const events = machine.submitAction({ type: "item", itemSlug: "cureall", targetIndex: 0 });
    expect(party[0].status).toHaveLength(1);
    drainEvents(events);

    expect(events.map((e) => e.type)).not.toContain("status_tick");
    expect(party[0].status).toHaveLength(0);
  });

  it.each(["potion", "revive", "boost_ranged"])("refuses %s on a healthy monster", (itemSlug) => {
    const inventory: Inventory = new Map([[itemSlug, 1]]);
    const machine = start([budaye()], inventory);

    expect(machine.submitAction({ type: "item", itemSlug, targetIndex: 0 })).toEqual([]);

    expect(inventory.get(itemSlug)).toBe(1);
    expect(machine.state).toBe("DECISION");
  });
});

describe("item data", () => {
  it("every special ball is a Tuxeball in the bag's terms", () => {
    const balls = Object.values(ITEMS).filter((i) => i.effects.some((e) => e.type === "capture"));
    expect(balls).toHaveLength(8);
    expect(balls.every((b) => b.throwable && b.consumable && b.usableIn[0] === "combat")).toBe(
      true,
    );
  });
});
