import type { Monster } from "../model/Monster";
import type { ElementSlug } from "./elements";
import type { TechniqueRange } from "./techniques";

export { STATUSES } from "./generated/statuses";

/** A stat that a status can change. */
export type BattleStat = "melee" | "ranged" | "armor" | "dodge" | "speed";

/** A status as upstream has it. combat/statusHandler.ts has what each one does. */
export interface StatusRecord {
  slug: string;
  name: string;
  /** Negative ones make a monster easier to catch. */
  category: "positive" | "negative";
  /** For the end of a turn. */
  text: string;
  /** What becomes of the status that the monster has. "removed": this new one does not come either. */
  onPositive?: "replaced" | "removed";
  onNegative?: "replaced" | "removed";
  /** Turns. Without it, a status stays until something ends it. */
  duration?: number;
  /** Stays after the battle. */
  persists?: boolean;
  /** Ends when a monster on either side goes back. */
  isBond?: boolean;
  /** A divisor of the full health, a chance, or health, by the status. */
  amount?: number;
  /** A second divisor of the full health. */
  loss?: number;
  /** The techniques that it is about. */
  ranges?: TechniqueRange[];
  /** Factors of the health that it takes, by the type of the monster. 0: it cannot get the status. */
  typeFactors?: Partial<Record<ElementSlug, number>>;
  /** Factors. */
  stats: Partial<Record<BattleStat, number>>;
}

/** What a monster has. Never changed in place, because a turn is worked out before it shows. */
export interface StatusInstance {
  readonly slug: string;
  /** Counted only for a status with a duration. */
  readonly turns: number;
  /** After the end of its first turn. Changes of stats start then. */
  readonly isSettled: boolean;
  /** Who gave it and gains by it. */
  readonly giver?: Monster;
}

/** The names of our own first statuses, in old saves. */
const OLD_NAMES: Record<string, string> = { poisoned: "poison", sleep: "noddingoff" };

export function currentStatusName(slug: string): string {
  return OLD_NAMES[slug] ?? slug;
}
