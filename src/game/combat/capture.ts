import catchData from "../data/catching.json";
import { MONSTERS } from "../data/monsters";
import { STATUSES } from "../data/statuses";
import type { Monster } from "../model/Monster";

export interface TuxeballDef {
  modifier: number;
  /** The malus always counts, and the bonus on top of it at the ball's own time of day. */
  daytime?: { is: boolean; bonus: number; malus: number };
  levelsGained?: number;
}

/** The shape of catching.json, which scripts/generate-items.ts writes from upstream. */
export interface CatchData {
  totalShakes: number;
  shakeConstant: number;
  shakeDenominator: number;
  shakeDivisor: number;
  maxCatchRate: number;
  balls: Record<string, TuxeballDef>;
}

export interface CaptureResult {
  success: boolean;
  /** Shakes shown: the one at which the monster breaks out, or all of them. */
  shakes: number;
}

const CATCHING: CatchData = catchData;
// The defaults in tuxemon/database/rules.py. No ball of the campaign has its own.
const STATUS_MODIFIERS = { positive: 1, negative: 1.2 };

export function isThreat(monster: Monster): boolean {
  return MONSTERS[monster.slug].species === "threat";
}

export function levelsGainedByBall(ballSlug: string): number {
  return CATCHING.balls[ballSlug]?.levelsGained ?? 0;
}

function ballModifier(ballSlug: string, isDaytime: boolean): number {
  const ball = CATCHING.balls[ballSlug];
  if (!ball) throw new Error(`Not a tuxeball: ${ballSlug}`);
  if (!ball.daytime) return ball.modifier;
  const { is, bonus, malus } = ball.daytime;
  return ball.modifier * malus * (is === isDaytime ? bonus : 1);
}

function statusModifier(target: Monster): number {
  return target.status.reduce((m, s) => m * STATUS_MODIFIERS[STATUSES[s.slug].category], 1);
}

/** Throw a ball: shake_check and capture in upstream's tuxemon/formula.py. */
export function rollCapture(
  ballSlug: string,
  target: Monster,
  isDaytime: boolean,
  random: () => number = Math.random,
): CaptureResult {
  const { totalShakes, shakeConstant, shakeDenominator, shakeDivisor, maxCatchRate } = CATCHING;
  const { maxHp, currentHp, slug } = target;
  const { catchRate, catchResistance } = MONSTERS[slug];
  const catchCheck =
    ((3 * maxHp - 2 * currentHp) *
      catchRate *
      statusModifier(target) *
      ballModifier(ballSlug, isDaytime)) /
    (3 * maxHp);
  const [min, max] = catchResistance;
  const resistance = min + random() * (max - min);
  const shakeCheck = Math.floor(
    (shakeConstant / (Math.sqrt(Math.sqrt(maxCatchRate / catchCheck)) * shakeDenominator)) *
      resistance,
  );
  for (let shake = 1; shake <= totalShakes; shake++) {
    // Python's randint includes both ends.
    if (Math.floor(random() * (shakeDivisor + 1)) > shakeCheck)
      return { success: false, shakes: shake };
  }
  return { success: true, shakes: totalShakes };
}
