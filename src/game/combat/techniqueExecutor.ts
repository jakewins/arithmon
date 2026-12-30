import { ELEMENT_SLUGS } from "../data/elements";
import { STATUSES } from "../data/statuses";
import type { Target, TechniqueDef } from "../data/techniques";
import { MONSTERS } from "../data/monsters";
import type { Monster } from "../model/Monster";
import { calculateDamage, healingOf, heldFactor, rollAccuracy, sunHealingOf } from "./formula";
import { applyStatus, immunity } from "./statusHandler";

export interface TechniqueUse {
  user: Monster;
  foe: Monster;
  technique: TechniqueDef;
  /** The hour of the day, or null inside. */
  sunHour: number | null;
  /** It misses, whatever the accuracy. */
  isSmitten?: boolean;
}

export interface TechniqueResult {
  /** The accuracy was enough. */
  hit: boolean;
  /** At least one effect did what it is for. */
  worked: boolean;
  damage: number;
  /** What the player finds, if the user is theirs. */
  money: number;
  /** What to say after "... used ...!". */
  texts: string[];
}

/** Makes each status take hold, for QA scripts. */
export const debugFlags = {
  forceStatusApply: false,
};

/** Effects that take the same from each element. */
const NO_ELEMENT = ["sacrifice", "damageShare"];

const FULL_HEALTH = "But it's already at full health.";

/** Upstream's words for each multiplier, from tuxemon/combat/utils.py. */
function describeEffectiveness(effectiveness: number): string[] {
  if (effectiveness >= 4) return ["The attack did a lot of extra damage!"];
  if (effectiveness > 1) return ["The attack did extra damage!"];
  if (effectiveness <= 0.25) return ["The attack was strongly resisted!"];
  if (effectiveness < 1) return ["The attack was resisted!"];
  return [];
}

/**
 * Use a technique: this changes the monsters. The rules are in baseline/mechanic/damage-ranges and
 * baseline/battle/technique-special-effects. The machine does what takes longer: `hide`, `foresight` and `recharge`.
 */
export function executeTechnique(use: TechniqueUse): TechniqueResult {
  const { user, foe, technique, sunHour, isSmitten } = use;
  const hit = !isSmitten && rollAccuracy(technique.accuracy);
  const { damage: full, effectiveness } = calculateDamage(user, technique, foe);
  const potency = technique.potency * heldFactor(user, technique);
  const takesHold = () => hit && (debugFlags.forceStatusApply || Math.random() <= potency);
  const monstersOf = (targets: Target[]) => targets.map((t) => (t === "user" ? user : foe));
  const texts: string[] = [];
  let worked = false;
  let damage = 0;
  let money = 0;
  const heal = (health: number) => {
    if (user.currentHp >= user.maxHp) texts.push(FULL_HEALTH);
    user.currentHp = Math.min(user.maxHp, user.currentHp + health);
    worked = true;
  };

  for (const effect of technique.effects) {
    switch (effect.kind) {
      case "damage":
        if (hit && !foe.isHidden) damage += full;
        break;
      case "splash":
        damage += hit ? full : Math.floor(full / effect.divisor);
        break;
      case "heal":
        if (hit) heal(healingOf(user, technique));
        break;
      case "healShare":
        if (hit) heal(Math.floor(user.maxHp * effect.share));
        break;
      case "sunHeal": {
        const health = sunHour === null ? 0 : sunHealingOf(user, technique, sunHour);
        if (hit && health > 0) heal(health);
        break;
      }
      case "status":
        if (!takesHold()) break;
        for (const monster of monstersOf(effect.targets)) {
          const immune = immunity(monster, effect.status);
          if (immune) texts.push(immune);
          else applyStatus(monster, effect.status, user);
        }
        worked = true;
        break;
      case "cure":
        if (!takesHold()) break;
        for (const monster of monstersOf(effect.targets)) {
          const category = monster.status && STATUSES[monster.status.slug].category;
          if (effect.which === "all" || effect.which === category) monster.status = null;
        }
        worked = true;
        break;
      case "element": {
        if (!hit) break;
        const { element } = effect;
        const next =
          element === "random"
            ? ELEMENT_SLUGS[Math.floor(Math.random() * ELEMENT_SLUGS.length)]
            : element;
        for (const monster of monstersOf(effect.targets)) {
          const isAlready = monster.elements.includes(next);
          if (!isAlready) monster.elements = [next];
          const name = monster.name.toUpperCase();
          const type = next.toUpperCase();
          texts.push(isAlready ? `${name} is already ${type}!` : `${name} is ${type} type!`);
        }
        worked = true;
        break;
      }
      case "ownElements":
        if (!hit) break;
        for (const monster of monstersOf(effect.targets)) {
          monster.elements = MONSTERS[monster.slug].types;
        }
        worked = true;
        break;
      case "multi": {
        let hits = 0;
        while (!isSmitten && hits < effect.times && rollAccuracy(technique.accuracy)) hits++;
        damage += hits * full;
        if (hits > 0) texts.push(`Hit ${hits} time(s)!`);
        break;
      }
      case "hide":
        user.isHidden = true;
        worked = true;
        break;
      case "foresight":
      case "recharge":
        worked = true;
        break;
      case "money":
        if (hit) {
          money = full;
          worked = true;
          texts.push(`${user.name.toUpperCase()} gets $${String(money).padStart(4)}!`);
        } else {
          user.currentHp = Math.max(0, user.currentHp - full);
        }
        break;
      case "sacrifice":
        if (!hit) break;
        damage += Math.floor(user.currentHp * effect.share);
        user.currentHp = 0;
        worked = true;
        break;
      case "damageShare": {
        if (!hit) break;
        const share = Math.floor(foe.maxHp * effect.share);
        if (effect.targets.includes("foe")) damage += share;
        if (effect.targets.includes("user")) user.currentHp = Math.max(0, user.currentHp - share);
        worked = true;
        break;
      }
      case "passOn": {
        if (!hit || user.status?.slug !== effect.status) break;
        const immune = immunity(foe, effect.status);
        if (immune) texts.push(immune);
        else foe.status = user.status;
        user.status = null;
        worked = true;
        break;
      }
      case "scope": {
        const { armor, dodge, melee, ranged, speed } = foe;
        texts.push(`AR:${armor} DE:${dodge} ME:${melee} RD:${ranged} SD:${speed}`);
        worked = true;
        break;
      }
    }
  }

  if (damage > 0) {
    foe.currentHp = Math.max(0, foe.currentHp - damage);
    worked = true;
    if (full > 0 && !NO_ELEMENT.some((kind) => technique.effects.some((e) => e.kind === kind))) {
      texts.push(...describeEffectiveness(effectiveness));
    }
  }
  const ownText = worked ? technique.successText : (technique.failText ?? "It missed...");
  if (ownText?.trim()) texts.unshift(ownText.replace("{user}", user.name));
  return { hit, worked, damage, money, texts };
}
