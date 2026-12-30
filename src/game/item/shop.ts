import { ITEMS } from "../data/items";
import { MONSTERS } from "../data/monsters";
import type { ShopDef, ShopItem, ShopMonster } from "../data/shops";
import { t } from "../i18n";
import { Monster } from "../model/Monster";
import { giveMonster, type GameSession } from "../session";
import { addItem, getInventoryItems, getItemCount, removeItem } from "./inventory";
import type { ItemDef } from "./item";

// The rules of upstream's tuxemon/economy: what a shop has, and what it pays.

/** One line of a shop. */
export interface Offer {
  type: "item" | "monster";
  slug: string;
  name: string;
  description: string;
  /** For one, in the direction of the trade. */
  price: number;
  /** How many there are, if there is an end to them. */
  count?: number;
  /** Only of a monster. */
  level?: number;
}

const byName = (a: Offer, b: Offer) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const stockKey = (shop: ShopDef, slug: string) => `${shop.slug}:${slug}`;

function stockOf(
  { shopStock }: GameSession,
  shop: ShopDef,
  ware: ShopItem | ShopMonster,
): number | undefined {
  return ware.stock === undefined
    ? undefined
    : (shopStock[stockKey(shop, ware.slug)] ?? ware.stock);
}

/** What the player can buy now. `daytime` is from the player's arrival on the map, as upstream. */
export function offersToBuy(from: GameSession, shop: ShopDef, type: Offer["type"]): Offer[] {
  const daytime = from.player.gameVariables.get("daytime");
  const wares = type === "item" ? shop.items : shop.monsters;
  return wares
    .filter((ware) => stockOf(from, shop, ware) !== 0)
    .filter((ware) => ware.daytime === undefined || String(ware.daytime) === daytime)
    .map((ware): Offer => {
      const { slug, price } = ware;
      const count = stockOf(from, shop, ware);
      if ("level" in ware) {
        const { name, descriptionKey } = MONSTERS[slug];
        return {
          type,
          slug,
          name,
          description: t(descriptionKey),
          price,
          count,
          level: ware.level,
        };
      }
      const { name, description } = ITEMS[slug];
      return { type, slug, name, description, price, count };
    })
    .sort(byName);
}

export function resalePrice(shop: ShopDef, item: ItemDef): number {
  const stocked = shop.items.find((i) => i.slug === item.slug);
  return stocked ? stocked.cost : Math.round(item.buyPrice * shop.sellMultiplier);
}

/** What the player can sell. */
export function offersToSell(from: GameSession, shop: ShopDef): Offer[] {
  return getInventoryItems(from.player.inventory)
    .filter(({ item }) => item.resellable)
    .map(({ item, count }): Offer => {
      const { slug, name, description } = item;
      return { type: "item", slug, name, description, price: resalePrice(shop, item), count };
    })
    .sort(byName);
}

/** The most that the player can buy: 0 if there is too little money for one. */
export function mostToBuy(from: GameSession, { price, count }: Offer): number {
  return Math.min(Math.floor(from.player.money / price), count ?? Infinity);
}

/** False, and nothing changes, if the player has too little money or the shop has too few. */
export function buy(by: GameSession, shop: ShopDef, offer: Offer, count: number): boolean {
  if (count < 1 || count > mostToBuy(by, offer)) return false;
  by.player.money -= count * offer.price;
  if (offer.count !== undefined) by.shopStock[stockKey(shop, offer.slug)] = offer.count - count;
  if (offer.type === "item") addItem(by.player.inventory, offer.slug, count);
  else {
    for (let i = 0; i < count; i++) {
      const monster = Monster.spawn(offer.slug, offer.level!);
      monster.acquire("purchased");
      giveMonster(by, monster);
    }
  }
  return true;
}

/** The shop can sell the items again. False, and nothing changes, if the player has too few. */
export function sell(by: GameSession, shop: ShopDef, offer: Offer, count: number): boolean {
  if (count < 1 || count > getItemCount(by.player.inventory, offer.slug)) return false;
  removeItem(by.player.inventory, offer.slug, count);
  by.player.money += count * offer.price;
  const ware = shop.items.find(({ slug }) => slug === offer.slug);
  const stock = ware && stockOf(by, shop, ware);
  if (stock !== undefined) by.shopStock[stockKey(shop, offer.slug)] = stock + count;
  return true;
}
