import type { Stage } from "../data/monsters";

// Upstream's config_monster.yaml and tuxemon/monster/bond.py; baseline/mechanic/bond.

/** How a monster came to the player: the bond it starts with, and a factor on the experience it gains. */
const ORIGINS = {
  unknown: { bond: 25, experience: 1 },
  captured: { bond: 25, experience: 1 },
  traded: { bond: 10, experience: 1.5 },
  bred: { bond: 40, experience: 1.2 },
  gifted: { bond: 30, experience: 1.2 },
  purchased: { bond: 20, experience: 0.9 },
  rescued: { bond: 35, experience: 1.3 },
  created: { bond: 25, experience: 1 },
};
export type Acquisition = keyof typeof ORIGINS;

export const START_BOND = ORIGINS.unknown.bond;
export const MAX_BOND = 100;
export const BOND_FOR_WIN = 3;
/** Only with the friendship scroll in the bag. */
export const BOND_FOR_FAINT = -10;
export const FRIENDSHIP_SCROLL = "friendship_scroll";

export function isAcquisition(text: string): text is Acquisition {
  return text in ORIGINS;
}

export function startBond(origin: Acquisition): number {
  return ORIGINS[origin].bond;
}

export function experienceFactor(origin: Acquisition): number {
  return ORIGINS[origin].experience;
}

/** A monster that evolves has at least this bond then. */
export function leastBond(stage: Stage): number {
  return { basic: 0, standalone: 0, stage1: 20, stage2: 40 }[stage];
}

/** How red the heart is, in thirds. */
export function heartThirds(bond: number): number {
  return [20, 50, 75].filter((most) => bond > most).length;
}
