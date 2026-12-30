/**
 * Status condition definitions, ported (lightly) from
 * `upstream/mods/tuxemon/db/status/*.yaml`. Each status applies a per-turn
 * effect, and may gate a monster from acting on its turn (sleep).
 */

import type { Monster } from "../model/Monster";

export const STATUS_SLUGS = ["poisoned", "burn", "sleep"] as const;
export type StatusSlug = (typeof STATUS_SLUGS)[number];

export interface StatusInstance {
  slug: StatusSlug;
  /** Counts down each end-of-turn tick. Removed when it reaches 0. */
  turnsRemaining: number;
}

export interface StatusTickEvent {
  type: "status_tick";
  /** Damage dealt by this tick. 0 if the status only flavors/gates. */
  damage: number;
  /** Monster that suffered the tick. */
  monster: Monster;
  /** Status that ticked. */
  slug: StatusSlug;
  message: string;
}

export interface StatusDef {
  slug: StatusSlug;
  /** Bad ones make a monster easier to catch. */
  category: "positive" | "negative";
  /** Initial `turnsRemaining` value when applied. */
  duration: number;
  /** Display name surfaced in combat log messages. */
  displayName: string;
  /**
   * End-of-turn tick PREVIEW. Computes what *would* happen (damage amount,
   * message) without mutating the monster. The caller wraps the returned
   * data into an `apply` closure that runs in lockstep with narration
   * (STORY-0233). Returns `null` for tick-free statuses (e.g. sleep, which
   * only gates actions).
   */
  onTurnEnd(monster: Monster): StatusTickEvent | null;
  /**
   * If true, the monster cannot act on its turn while this status is active.
   * Sleep returns true; poison/burn return false.
   */
  gatesAction(): boolean;
  /**
   * Multiplier applied to the monster's melee damage output. 1.0 for most;
   * burn halves melee output (modeled inline here until STORY-0069 introduces
   * the stat-stage pipeline).
   */
  meleeOutputMultiplier?: number;
  /** Message shown when this status is first applied. */
  applyMessage(monster: Monster): string;
  /** Message shown when the status wears off naturally. */
  wearOffMessage(monster: Monster): string;
}

/** Default tick damage = 1/8 of max HP, mirroring upstream's `8 weakest`. */
function defaultTickDamage(monster: Monster): number {
  return Math.max(1, Math.floor(monster.maxHp / 8));
}

export const STATUSES: Record<StatusSlug, StatusDef> = {
  poisoned: {
    slug: "poisoned",
    category: "negative",
    duration: 4,
    displayName: "Poisoned",
    onTurnEnd(monster) {
      const damage = Math.min(defaultTickDamage(monster), monster.currentHp);
      return {
        type: "status_tick",
        damage,
        monster,
        slug: "poisoned",
        message: `${monster.name} took ${damage} poison damage!`,
      };
    },
    gatesAction: () => false,
    applyMessage: (m) => `${m.name} was poisoned!`,
    wearOffMessage: (m) => `${m.name} recovered from poison.`,
  },
  burn: {
    slug: "burn",
    category: "negative",
    duration: 4,
    displayName: "Burned",
    onTurnEnd(monster) {
      const damage = Math.min(defaultTickDamage(monster), monster.currentHp);
      return {
        type: "status_tick",
        damage,
        monster,
        slug: "burn",
        message: `${monster.name} was hurt by its burn! (${damage})`,
      };
    },
    gatesAction: () => false,
    // Hard-coded melee debuff until STORY-0069 generalizes stat stages.
    meleeOutputMultiplier: 0.5,
    applyMessage: (m) => `${m.name} was burned!`,
    wearOffMessage: (m) => `${m.name}'s burn faded.`,
  },
  sleep: {
    slug: "sleep",
    category: "negative",
    duration: 2,
    displayName: "Asleep",
    onTurnEnd: () => null,
    gatesAction: () => true,
    applyMessage: (m) => `${m.name} fell asleep!`,
    wearOffMessage: (m) => `${m.name} woke up!`,
  },
};

export function isStatusSlug(value: string): value is StatusSlug {
  return value in STATUSES;
}
