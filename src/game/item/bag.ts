import type { Monster } from "../model/Monster";
import { getInventoryItems, type Inventory } from "./inventory";
import type { ItemDef } from "./item";
import { canUseItem, isUnbuilt } from "./use";

export interface BagEntry {
  item: ItemDef;
  count: number;
}

export const ITEMS_PER_PAGE = 11;
const SORT_ORDER: ItemDef["sort"][] = ["potion", "utility"];

/** What the bag lists in the world, in the order that the player got the items. */
export function worldBag(inventory: Inventory): BagEntry[] {
  return getInventoryItems(inventory).filter(({ item }) => item.visible);
}

/** What the bag lists in a battle: only what can be used now. */
export function battleBag(
  inventory: Inventory,
  party: Monster[],
  enemy: Monster,
  isWild: boolean,
): BagEntry[] {
  return worldBag(inventory).filter(
    ({ item }) =>
      item.usableIn.includes("combat") &&
      (isUnbuilt(item) ||
        party.some((m) => canUseItem(item, m)) ||
        (item.throwable && canUseItem(item, enemy, isWild))),
  );
}

/** Upstream cuts the pages first and then sorts each page by itself. */
export function bagPages(entries: BagEntry[]): BagEntry[][] {
  const pages: BagEntry[][] = [];
  for (let start = 0; start === 0 || start < entries.length; start += ITEMS_PER_PAGE) {
    pages.push(
      entries.slice(start, start + ITEMS_PER_PAGE).sort((a, b) => {
        const bySort = SORT_ORDER.indexOf(a.item.sort) - SORT_ORDER.indexOf(b.item.sort);
        const [nameA, nameB] = [a.item.name.toLowerCase(), b.item.name.toLowerCase()];
        return bySort || (nameA < nameB ? -1 : nameA > nameB ? 1 : 0);
      }),
    );
  }
  return pages;
}
