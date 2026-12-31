import { Monster } from "../model/Monster";
import { STATUSES, type BattleStat } from "../data/statuses";
import type { TechniqueDef, TechniqueRange } from "../data/techniques";
import { MONSTERS } from "../data/monsters";
import { experienceFactor } from "../model/bond";
import { roundHalfToEven } from "../units";
import { effectivenessMultiplier } from "./elements";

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

/**
 * A stat with the changes by the monster's status and by items. Upstream works them out and never uses them, by mistake.
 * We follow its records, as a technique such as Boulder would do nothing: baseline/battle/status-damage B6.
 */
export function battleStat(monster: Monster, stat: BattleStat): number {
  const { status, boosts } = monster;
  const factor = status?.isSettled ? (STATUSES[status.slug].stats[stat] ?? 1) : 1;
  // As upstream, the item adds its share of the plain stat.
  const boost = Math.floor(monster[stat] * (boosts[stat] ?? 0));
  return Math.max(1, Math.round(monster[stat] * factor) + boost);
}

/** A held monster has half the power and potency with some ranges. */
export function heldFactor({ status }: Monster, { range }: TechniqueDef): number {
  if (!status?.isSettled || !["grabbed", "stuck"].includes(status.slug)) return 1;
  const { ranges, amount } = STATUSES[status.slug];
  return ranges!.includes(range) ? 1 / amount! : 1;
}

/** Of two attackers, the one with the LOWER value acts first. Upstream has it so: speed_monster. */
export function actionSpeed(monster: Monster, technique: TechniqueDef): number {
  const [speed, dodge] = [battleStat(monster, "speed"), battleStat(monster, "dodge")];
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

/** What a technique takes if it hits: baseline/mechanic/damage-ranges. */
export function calculateDamage(
  attacker: Monster,
  technique: TechniqueDef,
  defender: Monster,
): DamageResult {
  const { range, types } = technique;
  const power = technique.power * heldFactor(attacker, technique);
  const effectiveness = effectivenessMultiplier(types, defender.elements);
  if (range === "special") return { damage: 0, effectiveness };
  let strength = 7 + attacker.level;
  let resistance = 1;
  if (range !== "reliable") {
    const [own, other] = RANGE_STATS[range];
    strength *= battleStat(attacker, own);
    resistance = battleStat(defender, other);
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

/** Upstream's photogenesis: most at noon, nothing before 6 and after 18. */
export function sunHealingOf(monster: Monster, technique: TechniqueDef, hour: number): number {
  const strongest = MONSTERS[monster.slug].baseStats.hp / 2;
  const sun = Math.max(0, 1 - ((hour - 12) / 6) ** 2);
  return Math.floor((7 + monster.level * technique.healingPower) * strongest * sun);
}

export function rollAccuracy(accuracy: number): boolean {
  return Math.random() <= accuracy;
}

/** `failedAttempts` does not count this one. */
export function rollFlee(failedAttempts: number, userLevel: number, targetLevel: number): boolean {
  return Math.random() <= 0.4 + 0.15 * (failedAttempts + userLevel - targetLevel);
}
