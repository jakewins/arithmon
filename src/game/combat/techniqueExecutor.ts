import type { Monster } from "../model/Monster";
import type { TechniqueDef, TechniqueEffect } from "../data/techniques";
import { calculateDamage, rollAccuracy } from "./formula";
import { previewApplyStatus } from "./statusHandler";
import { adjustStage } from "./statStages";

/** One text about a technique. The first of a technique is always `attack`. */
export interface ExecutorEvent {
  type: "attack" | "status_apply" | "heal" | "stat_stage";
  message: string;
  /** On `attack`: whether it hit, and the health that it takes. */
  hit?: boolean;
  damage?: number;
  /** Changes the monsters. See CombatEvent. */
  apply?: () => void;
}

/**
 * Force status-apply rolls to succeed regardless of `chance`. Used by QA
 * puppeteer scripts to deterministically demonstrate status mechanics.
 */
export const debugFlags = {
  forceStatusApply: false,
};

/** Upstream's words: combat_miss and what tuxemon/combat/utils.py says for each multiplier. */
function describeResult(hit: boolean, effectiveness: number): string {
  if (!hit) return "\nIt missed...";
  if (effectiveness >= 4) return "\nThe attack did a lot of extra damage!";
  if (effectiveness > 1) return "\nThe attack did extra damage!";
  if (effectiveness <= 0.25) return "\nThe attack was strongly resisted!";
  if (effectiveness < 1) return "\nThe attack was resisted!";
  return "";
}

/** Roll and work out a technique, without a change to the monsters: each event has its own `apply`. */
export function executeTechnique(
  attacker: Monster,
  defender: Monster,
  technique: TechniqueDef,
): ExecutorEvent[] {
  const hit = rollAccuracy(technique.accuracy);
  let damage = 0;
  let effectiveness = 1;
  if (hit) {
    for (const effect of technique.effects) {
      if (effect.kind !== "damage") continue;
      const result = calculateDamage(attacker, technique, defender, effect.power);
      damage += result.damage;
      effectiveness = result.effectiveness;
    }
  }
  const attack: ExecutorEvent = {
    type: "attack",
    message: `${attacker.name} used ${technique.name}!${describeResult(hit, effectiveness)}`,
    hit,
    damage,
    apply: () => {
      defender.currentHp = Math.max(0, defender.currentHp - damage);
    },
  };
  // The rest would be lost on a monster that faints.
  if (!hit || damage >= defender.currentHp) return [attack];
  return [attack, ...technique.effects.flatMap((e) => sideEffect(e, attacker, defender))];
}

/** What an effect does next to its damage. */
function sideEffect(
  effect: TechniqueEffect,
  attacker: Monster,
  defender: Monster,
): ExecutorEvent[] {
  switch (effect.kind) {
    case "damage":
      return [];
    case "applyStatus": {
      const target = effect.target === "self" ? attacker : defender;
      if (!debugFlags.forceStatusApply && Math.random() >= effect.chance) {
        return [];
      }
      const preview = previewApplyStatus(target, effect.status);
      if (!preview) {
        // Already had the status — no event.
        return [];
      }
      return [
        {
          type: "status_apply",
          message: preview.message,
          apply: preview.apply,
        },
      ];
    }
    case "heal": {
      const target = effect.target === "self" ? attacker : defender;
      return [
        {
          type: "heal",
          message: `${target.name} recovered ${effect.amount} HP!`,
          apply: () => {
            target.currentHp = Math.min(target.maxHp, target.currentHp + effect.amount);
          },
        },
      ];
    }
    case "statStage": {
      const target = effect.target === "self" ? attacker : defender;
      const current = target.statStages[effect.stat];
      const { newStage, clamped } = adjustStage(current, effect.delta);
      if (clamped && newStage === current) {
        return [
          {
            type: "stat_stage",
            message: `${target.name}'s ${effect.stat} can't go ${effect.delta > 0 ? "higher" : "lower"}!`,
          },
        ];
      }
      return [
        {
          type: "stat_stage",
          message: describeStageChange(target.name, effect.stat, effect.delta),
          apply: () => {
            target.statStages[effect.stat] = newStage;
          },
        },
      ];
    }
  }
}

function describeStageChange(name: string, stat: string, delta: number): string {
  const direction = delta > 0 ? "rose" : "fell";
  const intensity = Math.abs(delta) >= 2 ? " sharply" : "";
  return `${name}'s ${stat} ${direction}${intensity}!`;
}
