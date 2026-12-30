import { Monster } from "../model/Monster";
import type { TechniqueDef, TechniqueRange } from "../data/techniques";
import { MONSTERS } from "../data/monsters";
import { experienceFactor } from "../model/bond";
import { roundHalfToEven } from "../units";
import { effectivenessMultiplier } from "./elements";
import { meleeMultiplier } from "./statusHandler";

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
export function actionSpeed({ speed, dodge }: Monster, technique: TechniqueDef): number {
  return Math.floor(Math.max(speed * (1 + 0.25 * technique.speed), 1) + dodge * 0.01);
}

/** The stats of the user and of the target: upstream's mods/range_map.yaml. */
const RANGE_STATS: Record<
  Exclude<TechniqueRange, "reliable" | "special">,
  ["melee" | "ranged", "armor" | "dodge"]
> = {
  melee: ["melee", "armor"],
  touch: ["melee", "dodge"],
  ranged: ["ranged", "dodge"],
  reach: ["ranged", "armor"],
};

export interface DamageResult {
  damage: number;
  effectiveness: number;
}

/** What a technique takes if it hits: baseline/mechanic/damage-ranges. Our burn halves what `melee` gives. */
export function calculateDamage(
  attacker: Monster,
  { range, types, power }: TechniqueDef,
  defender: Monster,
): DamageResult {
  const effectiveness = effectivenessMultiplier(types, MONSTERS[defender.slug].types);
  if (range === "special") return { damage: 0, effectiveness };
  let strength = 7 + attacker.level;
  let resistance = 1;
  if (range !== "reliable") {
    const [own, other] = RANGE_STATS[range];
    strength *= attacker[own] * (own === "melee" ? meleeMultiplier(attacker) : 1);
    resistance = Math.max(1, defender[other]);
  }
  return {
    damage: Math.floor((strength * power * effectiveness) / resistance),
    effectiveness,
  };
}

/** Upstream's simple_heal. */
export function healingOf(monster: Monster, { healingPower }: TechniqueDef): number {
  return Math.floor(7 + monster.level * healingPower);
}

export function rollAccuracy(accuracy: number): boolean {
  return Math.random() <= accuracy;
}

/** `failedAttempts` does not count this one. */
export function rollFlee(failedAttempts: number, userLevel: number, targetLevel: number): boolean {
  return Math.random() <= 0.4 + 0.15 * (failedAttempts + userLevel - targetLevel);
}
