import { Monster } from "../model/Monster";
import { TechniqueDef } from "../data/techniques";
import { TECHNIQUE_TIMING } from "../data/generated/techniqueTiming";
import { MONSTERS } from "../data/monsters";
import { experienceFactor } from "../model/bond";
import { roundHalfToEven } from "../units";
import { effectivenessMultiplier } from "./elements";
import { meleeMultiplier } from "./statusHandler";
import { effectiveStat } from "./statStages";

/** Cumulative XP required to reach a given level. Uses medium-fast cubic curve. */
export function xpForLevel(level: number): number {
  return Math.floor(level * level * level);
}

/** Upstream's levels end here. */
export const MAX_LEVEL = 100;

/** What one of the monsters that hurt the loser gains: upstream's combat/experience_strategies.py. */
export function experienceFor(loser: Monster, winner: Monster, attackers: number): number {
  const base = Math.floor(Math.floor(loser.totalXp / loser.level) * loser.expModifier);
  return Math.floor(roundHalfToEven(base * experienceFactor(winner.acquisition)) / attackers);
}

/** What a trainer pays for each monster that hurt the loser. */
export function prizeFor(loser: Monster): number {
  return Math.floor(loser.level * loser.moneyModifier);
}

/** Of two attackers, the one with the LOWER value acts first. Upstream has it so: speed_monster. */
export function actionSpeed(monster: Monster, technique: TechniqueDef): number {
  const { speed, dodge, statStages } = monster;
  const factor = 1 + 0.25 * (TECHNIQUE_TIMING[technique.slug]?.speed ?? 0);
  const base = Math.max(effectiveStat(speed, statStages.speed) * factor, 1);
  return Math.floor(base + effectiveStat(dodge, statStages.dodge) * 0.01);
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
  return Math.random() <= accuracy;
}

/** `failedAttempts` does not count this one. */
export function rollFlee(failedAttempts: number, userLevel: number, targetLevel: number): boolean {
  return Math.random() <= 0.4 + 0.15 * (failedAttempts + userLevel - targetLevel);
}
