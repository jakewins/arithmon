import { Monster } from "../model/Monster";
import { TechniqueDef } from "../data/techniques";
import { MONSTERS } from "../data/monsters";
import { effectivenessMultiplier } from "./elements";
import { meleeMultiplier } from "./statusHandler";
import { effectiveStat } from "./statStages";

/** Cumulative XP required to reach a given level. Uses medium-fast cubic curve. */
export function xpForLevel(level: number): number {
  return Math.floor(level * level * level);
}

/** XP awarded for defeating a monster with the given level and base XP yield. */
export function calculateXpReward(defeatedLevel: number, baseXpYield: number): number {
  return Math.floor((baseXpYield * defeatedLevel) / 5);
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
}

/**
 * Compute the damage done by an attack of `power` (from the technique's
 * `damage` effect) using `technique.range` to pick attacker/defender stats.
 * Burn halves melee output (modeled as a status multiplier).
 */
export function calculateDamage(
  attacker: Monster,
  technique: TechniqueDef,
  defender: Monster,
  power: number,
): DamageResult {
  const defenderDef = MONSTERS[defender.slug];
  const effectiveness = effectivenessMultiplier(technique.element, defenderDef.types);
  const rawOffense = technique.range === "melee" ? attacker.melee : attacker.ranged;
  const rawDefense = technique.range === "melee" ? defender.armor : defender.dodge;
  const offenseStage =
    technique.range === "melee" ? attacker.statStages.melee : attacker.statStages.ranged;
  const defenseStage =
    technique.range === "melee" ? defender.statStages.armor : defender.statStages.dodge;
  const offenseStat = effectiveStat(rawOffense, offenseStage);
  const defenseStat = effectiveStat(rawDefense, defenseStage);
  const offenseMultiplier = technique.range === "melee" ? meleeMultiplier(attacker) : 1;
  const base = ((7 + attacker.level) * offenseStat * power) / defenseStat;
  return {
    damage: Math.floor(base * effectiveness * offenseMultiplier),
    effectiveness,
  };
}

export function rollAccuracy(accuracy: number): boolean {
  return Math.random() < accuracy;
}

export function rollFleeChance(attempts: number, userLevel: number, targetLevel: number): boolean {
  const chance = Math.min(0.95, 0.4 + 0.15 * (attempts + userLevel - targetLevel));
  return Math.random() < chance;
}

// Values from upstream's config_capture.yaml and config_monster.yaml.
const SHAKE_CONSTANT = 524325;
const SHAKE_DENOMINATOR = 8;
const SHAKE_DIVISOR = 65536;
const MAX_CATCH_RATE = 100;

/**
 * The highest roll that still passes one shake, as `shake_check` in upstream's formula.py.
 * STORY-0257 replaces this and adds the catch resistance of each monster and statuses.
 */
export function shakeCheck(target: Monster, ballModifier: number): number {
  const { maxHp, currentHp, slug } = target;
  const catchCheck =
    ((3 * maxHp - 2 * currentHp) * MONSTERS[slug].catchRate * ballModifier) / (3 * maxHp);
  const curve = Math.sqrt(Math.sqrt(MAX_CATCH_RATE / catchCheck));
  return Math.floor(SHAKE_CONSTANT / (curve * SHAKE_DENOMINATOR));
}

/** Rolls each shake. The monster breaks out at the first roll above `shakeValue`. */
export function attemptCapture(
  shakeValue: number,
  totalShakes = 4,
): { success: boolean; shakes: number } {
  for (let i = 0; i < totalShakes; i++) {
    const roll = Math.floor(Math.random() * (SHAKE_DIVISOR + 1));
    if (roll > shakeValue) {
      return { success: false, shakes: i + 1 };
    }
  }
  return { success: true, shakes: totalShakes };
}
