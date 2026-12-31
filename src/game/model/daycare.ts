import { MONSTERS } from "../data/monsters";
import type { GameSession } from "../session";
import { MAX_LEVEL } from "../combat/formula";
import type { Monster } from "./Monster";
import { isPair, TILES_FOR_NEWBORN } from "./newborn";

/**
 * The box of those in Granny Piper's care. The PC does not list it. As it is a box, versions of the game from before
 * the daycare keep it in their saves too.
 */
export const DAYCARE = "Daycare";
export const DAYCARE_LIMIT = 2;

/** Upstream gives 0.25 EXP for a step, and has two steps to a tile. */
const TILES_FOR_EXP = 2;
const PRICE_OF_EXP = 1;

/** Call it after each step of the player. */
export function stepInDaycare(session: GameSession): void {
  trainInDaycare(session);
  const kennel = session.kennels[DAYCARE];
  if (!kennel || !isPair(kennel.monsters)) return;
  kennel.pairTiles = Math.min((kennel.pairTiles ?? 0) + 1, TILES_FOR_NEWBORN);
}

/**
 * The rule is in upstream's Daycare.on_steps, which rounds each frame down to nothing, so nobody grows there. The
 * player's own count of steps keeps the half EXP here. Ours also counts for a pair.
 */
function trainInDaycare({ player, kennels }: GameSession): void {
  if (player.steps % TILES_FOR_EXP !== 0) return;
  for (const monster of kennels[DAYCARE]?.monsters ?? []) {
    if (monster.level >= MAX_LEVEL || player.money < PRICE_OF_EXP) continue;
    player.money -= PRICE_OF_EXP;
    if (monster.addXp(1).summary) monster.hasNewLevel = true;
  }
}

/** The first form of a kind that evolves. Upstream takes none of them. */
export function isTooYoung(monster: Monster): boolean {
  return MONSTERS[monster.slug].stage === "basic";
}
