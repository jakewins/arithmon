import type { Monster } from "../model/Monster";
import { STATUSES, type StatusInstance } from "../data/statuses";
import type { TechniqueDef } from "../data/techniques";

// The rules are in baseline/battle/status-damage and baseline/battle/status-control.

/** Give a status, which replaces the one that the monster has, or ends it, by their kinds. */
export function applyStatus(monster: Monster, slug: string, giver?: Monster): void {
  const record = STATUSES[slug];
  if (!record) throw new Error(`Unknown status: ${slug}`);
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
export function lastingStatus({ status, fainted }: Monster): StatusInstance | null {
  return status && !fainted && STATUSES[status.slug].persists ? status : null;
}

/** Any monster that comes into battle ends the holds on both sides. */
export function endBonds(monster: Monster): void {
  if (monster.status && STATUSES[monster.status.slug].isBond) monster.status = null;
}

/** Before a monster acts. It can lose its turn. */
export function losesTurn(monster: Monster): boolean {
  return hasStatus(monster, "noddingoff");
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
    case "burn":
      monster.currentHp = Math.max(0, monster.currentHp - share);
      break;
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
      if (!strikesBack(status, hit)) return wasSettled ? null : tell(text, monster);
      hit.user.currentHp = Math.max(0, hit.user.currentHp - share);
      break;
  }
  return tell(text, monster);
}

function strikesBack({ slug }: StatusInstance, hit?: Hit): hit is Hit {
  return !!hit && !hit.user.fainted && STATUSES[slug].ranges!.includes(hit.technique.range);
}

function tell(text: string, { name }: Monster): string {
  return text.replace("{target}", name);
}
