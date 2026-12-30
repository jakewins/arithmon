import type { Monster } from "../model/Monster";
import type { TechniqueDef, TechniqueEffect } from "../data/techniques";
import { calculateDamage, healingOf, rollAccuracy } from "./formula";
import { previewApplyStatus } from "./statusHandler";

/** One text about a technique. The first of a technique is always `attack`. */
export interface ExecutorEvent {
  type: "attack" | "status_apply";
  message: string;
  /** On `attack`: whether it did what it is for, and the health that it takes. */
  hit?: boolean;
  damage?: number;
  /** Changes the monsters. See CombatEvent. */
  apply?: () => void;
}

/** Makes each status take hold, for QA scripts. */
export const debugFlags = {
  forceStatusApply: false,
};

/** Upstream's words for each multiplier, from tuxemon/combat/utils.py. */
function describeEffectiveness(effectiveness: number): string {
  if (effectiveness >= 4) return "\nThe attack did a lot of extra damage!";
  if (effectiveness > 1) return "\nThe attack did extra damage!";
  if (effectiveness <= 0.25) return "\nThe attack was strongly resisted!";
  if (effectiveness < 1) return "\nThe attack was resisted!";
  return "";
}

/**
 * Roll and work out a technique, without a change to the monsters: each event has its own `apply`.
 * The rules are in baseline/mechanic/damage-ranges. What is in `unbuilt` does nothing, and no text speaks of it.
 */
export function executeTechnique(
  attacker: Monster,
  defender: Monster,
  technique: TechniqueDef,
): ExecutorEvent[] {
  const hit = rollAccuracy(technique.accuracy);
  const { damage: full, effectiveness } = calculateDamage(attacker, technique, defender);
  let damage = 0;
  let healing = 0;
  const statuses: Extract<TechniqueEffect, { kind: "status" }>[] = [];
  for (const effect of technique.effects) {
    if (effect.kind === "splash") damage += hit ? full : Math.floor(full / effect.divisor);
    if (!hit) continue;
    if (effect.kind === "damage") damage += full;
    if (effect.kind === "heal") healing += healingOf(attacker, technique);
    if (effect.kind === "healShare") healing += Math.floor(attacker.maxHp * effect.share);
    if (effect.kind === "status" && takesHold(technique)) statuses.push(effect);
  }

  const isHealthy = attacker.currentHp >= attacker.maxHp;
  const worked =
    damage > 0 || healing > 0 || statuses.length > 0 || (hit && technique.unbuilt.length > 0);
  let result = worked ? "" : "\nIt missed...";
  if (damage > 0) result = describeEffectiveness(effectiveness);
  else if (healing > 0 && isHealthy) result = "\nBut it's already at full health.";

  const attack: ExecutorEvent = {
    type: "attack",
    message: `${attacker.name} used ${technique.name}!${result}`,
    hit: worked,
    damage,
    apply: () => {
      defender.currentHp = Math.max(0, defender.currentHp - damage);
      attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + healing);
    },
  };
  const isFatal = damage >= defender.currentHp;
  const applied = statuses.flatMap(({ status, targets }) =>
    targets.flatMap((target): ExecutorEvent[] => {
      if (target === "foe" && isFatal) return [];
      const preview = previewApplyStatus(target === "user" ? attacker : defender, status);
      return preview ? [{ type: "status_apply", ...preview }] : [];
    }),
  );
  return [attack, ...applied];
}

function takesHold({ potency }: TechniqueDef): boolean {
  return debugFlags.forceStatusApply || Math.random() <= potency;
}
