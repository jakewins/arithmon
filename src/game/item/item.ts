import type { ElementSlug } from "../data/elements";
import type { BattleStat } from "../data/statuses";
import type { StatName } from "../model/traits";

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
  /** Takes away the obstacle in front of the player. `doneText` is the message for it. */
  | { type: "remove_entity"; doneText: string }
  | { type: "fishing" }
  | { type: "evolve" }
  /** Upstream's name of the technique. */
  | { type: "teach"; technique: string }
  /** Raises the stat for good, by this share of what it is now. */
  | { type: "raise"; stat: StatName; ratio: number }
  | { type: "gain_xp"; amount: number }
  /** The monster has only this type until the battle ends. */
  | { type: "switch_type"; element: ElementSlug }
  /** Raises the stat by this share until the battle ends. Upstream's does nothing: baseline/item/boost_ranged. */
  | { type: "boost"; stat: BattleStat; ratio: number };

/** What must be true before the item can be used: of a monster, or for a tool of the tile in front. */
export type ItemCondition =
  | { type: "hp"; operator: "<" | ">" | "=="; ratio: number }
  | { type: "fainted" }
  | { type: "has_status" }
  | { type: "wild" }
  | { type: "not_threat" }
  /** The character there has this picture. */
  | { type: "facing_sprite"; sprite: string }
  | { type: "facing_water" }
  /** It has an evolution. Those that need an item need nothing else, so `has_path` says it all. */
  | { type: "can_evolve" }
  /** The kind has one of these. */
  | { type: "tags"; any: string[] }
  | { type: "element"; element: string }
  | { type: "not_element"; element: string }
  | { type: "not_known"; technique: string }
  /** One of its evolutions needs this item. */
  | { type: "has_path"; item: string };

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
