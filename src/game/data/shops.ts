import type { ItemDef } from "../item/item";

export interface ShopInventory {
  /** `price` is what the player pays, and `cost` what the shop pays for the same item. */
  items: { slug: string; price: number; cost: number }[];
  /** The share of an item's own price that the shop pays if it does not stock the item. */
  sellMultiplier: number;
}

// Prices and inventories are verbatim from upstream's `db/economy/*.yaml`
// files in `mods/tuxemon`. `sellMultiplier` matches upstream's
// `resale_multiplier`. Per-shop per-item inventory caps (upstream `inventory`
// key) are not yet modeled — see follow-up STORY-0228.
const SHOP_REGISTRY: Record<string, ShopInventory> = {
  spyder_cotton_scoop: {
    items: [
      { slug: "potion", price: 20, cost: 5 },
      { slug: "revive", price: 100, cost: 20 },
      { slug: "tuxeball", price: 50, cost: 10 },
    ],
    sellMultiplier: 0.5,
  },
  // Cotton Town's tech shop (run by the `spyder_wayfarer1_norm` NPC). Stocks
  // evolution morph items and TMs. The morph/TM `effects` are stubbed in
  // items.ts until STORY-0226/STORY-0227 wire them up.
  spyder_cotton_tech: {
    items: [
      { slug: "miaow_milk", price: 2000, cost: 400 },
      { slug: "pyramidion", price: 2000, cost: 400 },
      { slug: "ox_stick", price: 2000, cost: 400 },
      { slug: "tm_avalanche", price: 2000, cost: 400 },
      { slug: "tm_blossom", price: 1000, cost: 200 },
    ],
    sellMultiplier: 0.5,
  },
  spyder_paper_scoop: {
    items: [
      { slug: "potion", price: 20, cost: 5 },
      { slug: "tuxeball", price: 50, cost: 10 },
      { slug: "revive", price: 100, cost: 20 },
    ],
    sellMultiplier: 0.5,
  },
};

export function getShop(slug: string): ShopInventory | undefined {
  return SHOP_REGISTRY[slug];
}

/** What the shop pays, as `_resolve_resale_base` in upstream's tuxemon/economy/economy.py. */
export function resalePrice(shop: ShopInventory, item: ItemDef): number {
  const stocked = shop.items.find((i) => i.slug === item.slug);
  return stocked ? stocked.cost : Math.round(item.buyPrice * shop.sellMultiplier);
}
