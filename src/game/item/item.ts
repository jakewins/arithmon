export type ItemCategory =
  | "none"
  | "elements"
  | "fossil"
  | "morph"
  | "potion"
  | "technique"
  | "phone"
  | "fish"
  | "destroy"
  | "capture"
  | "stats";

/** What the bag sorts by first. */
export type ItemSort = "potion" | "utility";

export type ItemUse = "combat" | "overworld";

export type ItemEffect =
  | { type: "heal"; amount: number; unit: "fixed" | "percentage" }
  /** Removes every status. */
  | { type: "restore" }
  | { type: "capture" }
  /** An effect that we do not have yet, in upstream's words. */
  | { type: "unbuilt"; upstream: string };

/** What must be true of a monster before the item can be used on it. */
export type ItemCondition =
  | { type: "hp"; operator: "<" | ">" | "=="; ratio: number }
  | { type: "fainted" }
  | { type: "has_status" }
  | { type: "wild" }
  | { type: "not_threat" }
  /** Only on items whose effect we do not have yet. */
  | { type: "unbuilt"; upstream: string };

export interface ItemDef {
  slug: string;
  name: string;
  description: string;
  sort: ItemSort;
  category: ItemCategory;
  /** File below public/assets. */
  sprite: string;
  usableIn: ItemUse[];
  effects: ItemEffect[];
  conditions: ItemCondition[];
  /** 0 if upstream gives no price. */
  buyPrice: number;
  /** One is used up each time. */
  consumable: boolean;
  /** Listed in the bag. */
  visible: boolean;
  /** Thrown at the enemy, not used on a monster of the party. */
  throwable: boolean;
  resellable: boolean;
}
