import type { ElementSlug } from "./elements";
import { TECHNIQUE_RECORDS } from "./generated/techniques";

/** Which stats count for the damage: see RANGE_STATS in combat/formula.ts. A special technique does no damage. */
export type TechniqueRange = "melee" | "touch" | "ranged" | "reach" | "reliable" | "special";

export type TechniqueEffect =
  | { kind: "damage" }
  /** Damage, also on a miss, but divided. */
  | { kind: "splash"; divisor: number }
  /** By `healingPower` and the level. */
  | { kind: "heal" }
  /** A share of the user's full health. */
  | { kind: "healShare"; share: number }
  /** Heals by the sun, outside only. */
  | { kind: "sunHeal" }
  /** Takes hold by the chance `potency`, as `cure` does. */
  | { kind: "status"; status: string; targets: Target[] }
  | { kind: "cure"; which: "all" | "positive" | "negative"; targets: Target[] }
  /** Changes the element until the end of the battle. */
  | { kind: "element"; element: ElementSlug | "random"; targets: Target[] }
  | { kind: "ownElements"; targets: Target[] }
  /** Several hits, until one misses. */
  | { kind: "multi"; times: number }
  /** The user is out of reach until it uses the other technique at the end of the turn. */
  | { kind: "hide"; landing: string }
  /** Hits again so many turns later, with that number as its power. */
  | { kind: "foresight"; turns: number }
  /** Money for the player in place of damage. The user is hurt by a miss. */
  | { kind: "money" }
  /** The user faints, and the foe loses a share of the health that the user had. */
  | { kind: "sacrifice"; share: number }
  /** A share of the foe's full health. */
  | { kind: "damageShare"; share: number; targets: Target[] }
  /** The user's status goes to the foe. */
  | { kind: "passOn"; status: string }
  /** The other techniques of the user are ready a turn earlier. */
  | { kind: "recharge" }
  /** Tells the stats of the target. */
  | { kind: "scope" };

export type Target = "user" | "foe";

/** The technique can be chosen only while the foe has the status, or has not. */
export interface FoeCondition {
  status: string;
  isPresent: boolean;
}

/** A technique as upstream has it. */
export interface TechniqueRecord {
  slug: string;
  name: string;
  types: ElementSlug[];
  range: TechniqueRange;
  power: number;
  accuracy: number;
  potency: number;
  healingPower: number;
  /** From -3, extremely slow, to 3, extremely fast. */
  speed: number;
  /** Turns until a monster of the other side can choose it again. 1 is the next turn. */
  recharge: number;
  /** In place of nothing and of "It missed...". */
  successText?: string;
  failText?: string;
  effects: TechniqueEffect[];
  foeConditions?: FoeCondition[];
}

export interface TechniqueDef extends TechniqueRecord {
  /** The Dark Power that the player pays. */
  dpCost: number;
}

/**
 * Upstream's wait turned into our price: a point for each started point of power, at least one, and a point for
 * each turn of recharge after the first. No more than 5, so that full Dark Power always pays for any technique.
 */
export function darkPowerCost({ power, recharge }: { power: number; recharge: number }): number {
  return Math.min(5, Math.max(1, Math.ceil(power)) + recharge - 1);
}

/** Upstream's `ice_claw` is our `iceClaw`. */
export function techniqueKey(slug: string): string {
  return slug.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());
}

export const TECHNIQUES: Record<string, TechniqueDef> = Object.fromEntries(
  TECHNIQUE_RECORDS.map((record) => [record.slug, { ...record, dpCost: darkPowerCost(record) }]),
);

/** The other side uses this when none of its techniques is ready. */
export const STRUGGLE = TECHNIQUES.struggle;

/**
 * Techniques that we made up, which old saves can name, and what a monster knows instead. The element stays the
 * same. The next in weight are the idea of the technique, and its power and accuracy.
 */
const OLD_TECHNIQUES: Record<string, string> = {
  scratch: "gnaw", // the weak normal attack without a wait
  bite: "gnaw", // the same idea
  tackle: "gnaw", // both 1 with 1 Dark Power. Aardorn knew it together with hornAttack
  hornAttack: "ram", // 1.4 at 85%: 1.5 at 85%
  bodySlam: "assault", // 1.6 at 85%: 1.7 at 90%
  pounce: "crushingBite", // 1.8 at 80%: 1.8 at 90%
  glare: "strike", // the normal attack from afar that never misses
  growl: "barking", // a noise that upsets the foe
  harden: "boulder", // makes the user's armour harder
  rockThrow: "avalanche", // rocks from afar, 2 at 75%: 2.25 at 80%
  ember: "fireBall", // the weak fire from afar, both 90%
  fireball: "breatheFire", // 2.2 at 70%: 2.25 at 80%
  waterGun: "waterBullet", // 1.3 at 90%: 1.25 at 90%
  vineWhip: "stick", // 1.3 at 90%: 1.4 at 95%
  leafStorm: "overgrowth", // 2 at 75%: 2.25 at 80%, both from afar
  wingAttack: "peregrine", // 1.6 at 85%: 1.75 at 80%, both melee
  poisonSting: "spitPoison", // poison from afar
  spikeLaunch: "perfectCut", // 1.8 at 80%: 2 at 80%
  psybeam: "orbs", // 1.8 at 85%: 2 at 100%, both from afar
  lullaby: "sleepingPowder", // sleep, 80% for both
};

/** The techniques that a save names, each once, without those that we do not know. */
export function savedTechniques(slugs: string[]): TechniqueDef[] {
  const known = slugs.flatMap((slug) => TECHNIQUES[OLD_TECHNIQUES[slug] ?? slug] ?? []);
  return [...new Set(known)];
}
