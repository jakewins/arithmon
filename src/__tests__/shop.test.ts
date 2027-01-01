import { beforeEach, describe, expect, it, vi } from "vitest";
import { getShop } from "../game/data/shops";
import { buy, mostToBuy, offersToBuy, offersToSell, sell } from "../game/item/shop";
import { Monster } from "../game/model/Monster";
import { deleteSave, loadGame, saveGame } from "../game/save";
import { resetSession, session } from "../game/session";

// Facts from baseline/ui/shop and baseline/ui/monster-shop.

const TECH = getShop("spyder_cotton_tech")!;
const SCOOP = getShop("spyder_cotton_scoop")!;
const PETS = getShop("spyder_flower_petshop")!;
const HERE = { mapKey: "spyder_cotton_scoop", tileX: 3, tileY: 4, facing: "left" };

const slugs = (offers: { slug: string }[]) => offers.map(({ slug }) => slug);
const items = () => offersToBuy(session, TECH, "item");
const offer = (slug: string) => items().find((o) => o.slug === slug)!;

const stored = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => stored.set(key, value),
  removeItem: (key: string) => stored.delete(key),
});

beforeEach(() => {
  resetSession();
  Object.assign(session.player, { money: 5000 });
  deleteSave(1);
});

describe("shops", () => {
  it("run out of what has a stock, and sell it again after the player brought it back", () => {
    expect(offer("tm_avalanche")).toMatchObject({ name: "TM: Avalanche", price: 2000, count: 1 });
    expect(buy(session, TECH, offer("tm_avalanche"), 2)).toBe(false);
    expect(buy(session, TECH, offer("tm_avalanche"), 1)).toBe(true);
    expect(session.player.money).toBe(3000);
    expect(slugs(items())).toEqual(["miaow_milk", "ox_stick", "pyramidion", "tm_blossom"]);

    saveGame(1, HERE);
    resetSession();
    expect(offer("tm_avalanche")).toBeDefined();
    expect(loadGame(1)).toBe(true);
    expect(offer("tm_avalanche")).toBeUndefined();

    const [tm] = offersToSell(session, TECH);
    expect(tm).toMatchObject({ slug: "tm_avalanche", price: 400 });
    expect(sell(session, TECH, tm, 1)).toBe(true);
    expect(session.player.money).toBe(3400);
    expect(offer("tm_avalanche").count).toBe(1);
  });

  it("are full in a save from before the stock, which keeps its money and bag", () => {
    session.player.inventory.set("tm_avalanche", 1);
    saveGame(1, HERE);
    const save = JSON.parse(stored.get("arithmon_save")!);
    delete save.shopStock;
    stored.set("arithmon_save", JSON.stringify(save));
    expect(loadGame(1)).toBe(true);
    expect(items()).toHaveLength(5);
    expect(session.player.money).toBe(5000);
    expect([...session.player.inventory]).toEqual([["tm_avalanche", 1]]);
  });

  it.each([
    { money: 49, most: 2, bought: 1, left: 29 },
    { money: 40, most: 2, bought: 2, left: 0 },
    { money: 49, most: 2, bought: 3, left: 49 },
    { money: 19, most: 0, bought: 1, left: 19 },
  ])("take $bought potions at 20 from $money", ({ money, most, bought, left }) => {
    session.player.money = money;
    const potion = offersToBuy(session, SCOOP, "item").find((o) => o.slug === "potion")!;
    expect(mostToBuy(session, potion)).toBe(most);
    expect(buy(session, SCOOP, potion, bought)).toBe(money !== left);
    expect(session.player.money).toBe(left);
    expect(session.player.inventory.get("potion") ?? 0).toBe((money - left) / 20);
  });

  it("buy only what upstream lets them, by name", () => {
    session.player.inventory = new Map([
      ["tea", 2],
      ["sledgehammer", 1],
      ["potion", 3],
    ]);
    const offers = offersToSell(session, SCOOP);
    expect(offers.map((o) => [o.name, o.price, o.count])).toEqual([
      ["Potion", 5, 3],
      ["Tea", 150, 2],
    ]);
    expect(sell(session, SCOOP, offers[0], 4)).toBe(false);
  });

  it.each([
    { daytime: "true", has: ["tuxeball_diurnal"] },
    { daytime: "false", has: ["tuxeball_nocturnal"] },
    { daytime: undefined, has: [] },
  ])("have the ball for the time of day: $daytime", ({ daytime, has }) => {
    if (daytime) session.player.gameVariables.set("daytime", daytime);
    const offers = slugs(offersToBuy(session, getShop("spyder_timber_scoop")!, "item"));
    expect(offers.filter((slug) => slug.endsWith("urnal"))).toEqual(has);
    expect(offers).toHaveLength(6 + has.length);
  });

  it.each([
    { partySize: 1, party: 2, shelter: 0 },
    { partySize: 6, party: 6, shelter: 1 },
  ])("send a monster to a party of $partySize or the shelter", ({ partySize, party, shelter }) => {
    session.player.monsters = Array.from({ length: partySize }, () => Monster.spawn("nut", 5));
    const [fuzzlet, ...others] = offersToBuy(session, PETS, "monster");
    expect(fuzzlet).toMatchObject({ name: "Fuzzlet", level: 10, price: 500, count: 1 });
    expect(buy(session, PETS, fuzzlet, 1)).toBe(true);

    expect(session.player.money).toBe(4500);
    expect(session.player.monsters).toHaveLength(party);
    expect(session.kennels.Kennel.monsters).toHaveLength(shelter);
    const owned = [...session.player.monsters, ...session.kennels.Kennel.monsters];
    expect(owned[owned.length - 1]).toMatchObject({ slug: "fuzzlet", level: 10 });
    expect(offersToBuy(session, PETS, "monster")).toEqual(others);
  });
});
