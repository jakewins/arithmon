import shops from "./shops.json";

interface Ware {
  slug: string;
  /** What the player pays. */
  price: number;
  /** The shop has it only by day, or only at night. */
  daytime?: boolean;
}

export interface ShopItem extends Ware {
  /** What the shop pays for the same item. */
  cost: number;
  /** How many a new game starts with. Without it the shop never runs out. */
  stock?: number;
}

export interface ShopMonster extends Ware {
  level: number;
  stock: number;
}

export interface ShopDef {
  slug: string;
  /** The share of an item's own price that the shop pays if it does not stock the item. */
  sellMultiplier: number;
  items: ShopItem[];
  monsters: ShopMonster[];
}

/** From upstream by scripts/generate-shops.ts. */
const SHOPS: Record<string, ShopDef> = shops;

export function getShop(slug: string): ShopDef | undefined {
  return SHOPS[slug];
}
