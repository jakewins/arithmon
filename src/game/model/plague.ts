import type { Monster } from "./Monster";

/** The spyderbite, the one illness of the campaign. `inoculated` is for good. The rules: baseline/mechanic/plague. */
export type Plague = "infected" | "inoculated";

/** For each attack. */
const SPREAD_CHANCE = 1 / 8;

export function isInfected(monster: Monster): boolean {
  return monster.plague === "infected";
}

/** Whether a monster that attacks sneezes on its foe instead. Then the foe is infected. */
export function sneezesOn(attacker: Monster, foe: Monster): boolean {
  return isInfected(attacker) && foe.plague === null && Math.random() < SPREAD_CHANCE;
}
