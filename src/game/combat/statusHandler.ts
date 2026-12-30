import type { Monster } from "../model/Monster";
import { STATUSES, type StatusInstance } from "../data/statuses";
import type { TechniqueDef } from "../data/techniques";
import { calculateDamage } from "./formula";

// The rules are in baseline/battle/status-damage and baseline/battle/status-control.

/** How much of a status's harm a monster of its types takes. The lowest factor counts. */
function typeFactor({ elements }: Monster, slug: string): number {
  const factors = STATUSES[slug].typeFactors ?? {};
  const found = elements.flatMap((element) => factors[element] ?? []);
  return found.length ? Math.min(...found) : 1;
}

/** What to say if the monster cannot get the status, or null. */
export function immunity(monster: Monster, slug: string): string | null {
  if (typeFactor(monster, slug) > 0) return null;
  return `${monster.name} is immune to ${STATUSES[slug].name}`;
}

/** Give a status, which replaces the one that the monster has, or ends it, by their kinds. */
export function applyStatus(monster: Monster, slug: string, giver?: Monster): void {
  const record = STATUSES[slug];
  if (!record) throw new Error(`Unknown status: ${slug}`);
  if (immunity(monster, slug)) return;
  const old = monster.status;
  if (old?.slug === slug) {
    monster.status = { ...old, turns: 0 };
    return;
  }
  const isOldPositive = old && STATUSES[old.slug].category === "positive";
  const outcome = old && (isOldPositive ? record.onPositive : record.onNegative);
  monster.status = outcome === "removed" ? null : { slug, turns: 1, isSettled: false, giver };
}

export function hasStatus(monster: Monster, slug: string): boolean {
  return monster.status?.slug === slug;
}

/** What is left of a status when the battle is over. */
export function lastingStatus(monster: Monster): StatusInstance | null {
  const { status, fainted } = monster;
  if (!status || fainted || !STATUSES[status.slug].persists) return null;
  return immunity(monster, status.slug) ? null : status;
}

/** Any monster that comes into battle ends the holds on both sides. */
export function endBonds(monster: Monster): void {
  if (monster.status && STATUSES[monster.status.slug].isBond) monster.status = null;
}

/** Before a monster acts. It can lose its turn, and health with it. */
export function losesTurn(monster: Monster): boolean {
  const { status, maxHp } = monster;
  if (!status) return false;
  const { amount, loss } = STATUSES[status.slug];
  switch (status.slug) {
    case "noddingoff":
      return true;
    case "flinching":
      if (Math.random() <= amount!) return false;
      monster.status = null;
      return true;
    case "wild":
      if (Math.random() <= amount!) return false;
      loseHealth(monster, Math.floor(maxHp / loss!));
      return true;
    default:
      return false;
  }
}

/** Whether a confused monster uses any technique in place of the chosen one. */
export function getsMuddled(monster: Monster): boolean {
  return hasStatus(monster, "confused") && Math.random() < STATUSES.confused.amount!;
}

/** Whether a charmed monster misses its foe. */
export function isTooSmitten(monster: Monster): boolean {
  return hasStatus(monster, "charmed") && Math.random() > STATUSES.charmed.amount!;
}

/** A harpooned monster is hurt when it goes back or comes in. */
export function afterSwap(monster: Monster): void {
  if (!hasStatus(monster, "harpooned")) return;
  loseHealth(monster, Math.floor(monster.maxHp / STATUSES.harpooned.amount!));
}

/** Why the monster cannot go back, or null. Upstream's words, as in itemRefusal. */
export function swapRefusal({ name, status }: Monster): string | null {
  if (status?.slug !== "grabbed" && status?.slug !== "stuck") return null;
  const word = STATUSES[status.slug].name.toLowerCase();
  return `Can't switch monsters.\n${name.toUpperCase()} is ${word}!`;
}

/** Why no item can be used on the monster, or null. */
export function itemRefusal(monster: Monster): string | null {
  if (!hasStatus(monster, "lockdown")) return null;
  return `Items cannot be used on ${monster.name.toUpperCase()} while it is locked down.`;
}

/** Why the technique cannot be chosen against this foe, or null. Upstream only shows it in grey. */
export function techniqueRefusal({ foeConditions = [] }: TechniqueDef, foe: Monster) {
  const failed = foeConditions.find((c) => hasStatus(foe, c.status) !== c.isPresent);
  if (!failed) return null;
  const { status, isPresent } = failed;
  const word = status === "noddingoff" ? "asleep" : STATUSES[status].name.toLowerCase();
  return `${isPresent ? "Only" : "Not"} while ${foe.name} is ${word}.`;
}

function loseHealth(monster: Monster, health: number): void {
  monster.currentHp = Math.max(0, monster.currentHp - health);
}

/** After a monster has acted, or lost its turn. Returns what to say. */
export function afterAction(monster: Monster): string[] {
  const { status, name } = monster;
  switch (status?.slug) {
    case "exhausted":
      monster.status = null;
      break;
    case "charging":
      monster.status = null;
      applyStatus(monster, "chargedup");
      break;
    case "chargedup":
      monster.status = null;
      applyStatus(monster, "exhausted");
      break;
    case "noddingoff":
      if (Math.random() > 0.5 || status.turns > STATUSES.noddingoff.duration!) {
        monster.status = null;
        return [`${name.toUpperCase()} wakes up!`];
      }
  }
  return [];
}

/** Each time that the health can have changed. Returns what to say. */
export function afterHealthChange(monster: Monster): string[] {
  const name = monster.name.toUpperCase();
  if (hasStatus(monster, "recover") && monster.currentHp >= monster.maxHp) {
    monster.status = null;
    return [`${name} can't heal any further.`];
  }
  if (hasStatus(monster, "diehard") && monster.currentHp <= 1) {
    const hasFallen = monster.fainted;
    monster.currentHp = 1;
    monster.status = null;
    return [
      hasFallen ? `${name} fights through the pain.` : `${name} is too injured to gain Diehard.`,
    ];
  }
  return [];
}

/** A technique that hit a monster in this turn. */
export interface Hit {
  user: Monster;
  technique: TechniqueDef;
}

/** What the status does at the end of a turn. Returns what to say, or null. */
export function endTurnStatus(monster: Monster, hit?: Hit): string | null {
  const { status, maxHp } = monster;
  if (!status) return null;
  const { duration, amount, text } = STATUSES[status.slug];
  const share = Math.floor(maxHp / (amount ?? 1));
  const wasSettled = status.isSettled;
  monster.status = { ...status, turns: status.turns + (duration ? 1 : 0), isSettled: true };

  switch (status.slug) {
    case "poison":
    case "burn": {
      // Its type can have changed since it got the status.
      const immune = immunity(monster, status.slug);
      if (immune) {
        monster.status = null;
        return immune;
      }
      loseHealth(monster, Math.floor((maxHp / amount!) * typeFactor(monster, status.slug)));
      break;
    }
    case "recover": {
      const healing = Math.min(share, maxHp - monster.currentHp);
      if (healing === 0) return null;
      monster.currentHp += healing;
      break;
    }
    case "lifeleech": {
      const { giver } = status;
      if (!giver || giver.fainted) {
        monster.status = null;
        return null;
      }
      const life = Math.min(share, monster.currentHp, giver.maxHp - giver.currentHp);
      monster.currentHp -= life;
      giver.currentHp += life;
      break;
    }
    case "elementalshield":
    case "prickly":
    case "feedback":
    case "retaliate":
    case "revenge": {
      if (!strikesBack(status, hit)) return wasSettled ? null : tell(text, monster);
      const { user, technique } = hit;
      const isSame = status.slug === "retaliate" || status.slug === "revenge";
      const damage = isSame ? calculateDamage(user, technique, monster).damage : share;
      loseHealth(user, damage);
      if (status.slug === "revenge")
        monster.currentHp = Math.min(maxHp, monster.currentHp + damage);
      break;
    }
  }
  return tell(text, monster);
}

function strikesBack({ slug }: StatusInstance, hit?: Hit): hit is Hit {
  if (!hit || hit.user.fainted) return false;
  const { range } = hit.technique;
  return STATUSES[slug].ranges?.includes(range) ?? range !== "special";
}

function tell(text: string, { name }: Monster): string {
  return text.replace("{target}", name);
}
