import { MONSTERS, type Gender } from "../data/monsters";
import { roundHalfToEven } from "../units";

// What makes a monster different from others of its kind. It is drawn once and kept for life.
// Upstream's tuxemon/monster/stats.py and tuxemon/taste.py; baseline/mechanic/taste.

export interface MonsterStatsSnapshot {
  maxHp: number;
  melee: number;
  ranged: number;
  armor: number;
  dodge: number;
  speed: number;
}
export type StatName = keyof MonsterStatsSnapshot;

interface Taste {
  stat: StatName;
  factor: number;
  /** Its share when a taste is drawn. */
  weight: number;
}

/** Upstream's db/taste/taste.yaml. Their names are the messages `taste_<slug>`. */
export const WARM_TASTES = {
  peppy: { stat: "speed", factor: 1.1, weight: 1 },
  salty: { stat: "melee", factor: 1.1, weight: 1 },
  hearty: { stat: "armor", factor: 1.1, weight: 1 },
  zesty: { stat: "ranged", factor: 1.1, weight: 1 },
  refined: { stat: "dodge", factor: 1.1, weight: 1 },
  savory: { stat: "maxHp", factor: 1.05, weight: 0.4 },
} satisfies Record<string, Taste>;

export const COLD_TASTES = {
  mild: { stat: "speed", factor: 0.9, weight: 1 },
  sweet: { stat: "melee", factor: 0.9, weight: 1 },
  soft: { stat: "armor", factor: 0.9, weight: 1 },
  flakey: { stat: "ranged", factor: 0.9, weight: 1 },
  dry: { stat: "dodge", factor: 0.9, weight: 1 },
  bland: { stat: "maxHp", factor: 0.95, weight: 0.4 },
} satisfies Record<string, Taste>;

export interface Traits {
  /** Added to each stat before the tastes, from 0 to MAX_INDIVIDUAL. */
  individual: MonsterStatsSnapshot;
  warm: keyof typeof WARM_TASTES | null;
  /** Null only for some monsters of old saves: see `traitsForOldMonster`. */
  cold: keyof typeof COLD_TASTES | null;
  gender: Gender;
  /** Factors on the height and the weight of its kind, from 0.9 to 1.1. */
  height: number;
  weight: number;
}

export const MAX_INDIVIDUAL = 15;
const STAT_NAMES: StatName[] = ["maxHp", "armor", "dodge", "melee", "ranged", "speed"];

function fromEachStat(valueOf: (stat: StatName) => number): MonsterStatsSnapshot {
  const entries = STAT_NAMES.map((stat) => [stat, valueOf(stat)]);
  return Object.fromEntries(entries) as MonsterStatsSnapshot;
}

/** No random part and no tastes: the lowest stats that a kind has. Every monster was so once. */
export const PLAIN_TRAITS: Traits = {
  individual: fromEachStat(() => 0),
  warm: null,
  cold: null,
  gender: "neuter",
  height: 1,
  weight: 1,
};

/** `random` gives numbers as Math.random does. */
export function drawTraits(slug: string, random: () => number = Math.random): Traits {
  return {
    individual: fromEachStat(() => Math.floor(random() * (MAX_INDIVIDUAL + 1))),
    warm: drawTaste(WARM_TASTES, random),
    cold: drawTaste(COLD_TASTES, random),
    gender: drawGender(slug, random),
    height: 0.9 + 0.2 * random(),
    weight: 0.9 + 0.2 * random(),
  };
}

function drawGender(slug: string, random: () => number): Gender {
  const { genders } = MONSTERS[slug];
  return genders[Math.floor(random() * genders.length)];
}

/** The traits of a monster after it became another kind. That kind can lack its gender. */
export function traitsAfterEvolution(traits: Traits, slug: string): Traits {
  if (MONSTERS[slug].genders.includes(traits.gender)) return traits;
  return { ...traits, gender: drawGender(slug, Math.random) };
}

export function isGender(text: string): text is Gender {
  return text === "male" || text === "female" || text === "neuter";
}

/** Another warm or cold taste, by chance. Never the one it has. */
export function drawOtherTaste(traits: Traits, kind: "warm" | "cold"): Traits {
  const tastes: Record<string, Taste> = kind === "warm" ? WARM_TASTES : COLD_TASTES;
  const others = Object.entries(tastes).filter(([slug]) => slug !== traits[kind]);
  return { ...traits, [kind]: drawTaste(Object.fromEntries(others), Math.random) };
}

/** Of 1, how often a newborn has another taste than its parents. Less often in place of a rare one. */
const NEW_TASTE_CHANCE = 0.3;

/** The warm and the cold taste of a newborn, each from one of the parents. */
export function tastesFromParents(traits: Traits, mother: Traits, father: Traits): Traits {
  let child = traits;
  for (const kind of ["warm", "cold"] as const) {
    const taste = (Math.random() < 0.5 ? mother : father)[kind];
    const tastes: Record<string, Taste> = kind === "warm" ? WARM_TASTES : COLD_TASTES;
    child = { ...child, [kind]: taste };
    const isNew = !taste || Math.random() < NEW_TASTE_CHANCE * tastes[taste].weight;
    if (isNew) child = drawOtherTaste(child, kind);
  }
  return child;
}

function drawTaste<Slug extends string>(
  tastes: Record<Slug, Taste>,
  random: () => number,
): Slug | null {
  const all = Object.entries<Taste>(tastes) as [Slug, Taste][];
  let left = random() * all.reduce((sum, [, { weight }]) => sum + weight, 0);
  for (const [slug, { weight }] of all) {
    left -= weight;
    if (left < 0) return slug;
  }
  return all[all.length - 1][0];
}

/** What items added to the stats for good. */
export type RaisedStats = Partial<MonsterStatsSnapshot>;

/** Points that a monster won in fights. At level 100 each is worth 1 of the stat, at level 50 a half. */
export type TrainingPoints = Partial<MonsterStatsSnapshot>;

const MAX_POINTS = 150;
const MAX_ALL_POINTS = 300;
/** Upstream's order. It matters when only some of the points still fit. */
const TRAINING_ORDER: StatName[] = ["armor", "dodge", "maxHp", "melee", "ranged", "speed"];

const countAll = (points: TrainingPoints) =>
  Object.values(points).reduce((sum, count) => sum + count, 0);

/** What items added, from a save, without what cannot be: less than nothing would give a health below 0. */
export function raisedFromSave(saved?: RaisedStats | null): RaisedStats {
  const raised: RaisedStats = {};
  for (const stat of TRAINING_ORDER) {
    const amount = saved?.[stat];
    if (Number.isInteger(amount) && amount! > 0) raised[stat] = amount;
  }
  return raised;
}

/** The points of a save, without what cannot be. As upstream, too many in all shrink by the same share. */
export function pointsFromSave(saved?: TrainingPoints | null): TrainingPoints {
  const points: TrainingPoints = {};
  for (const stat of TRAINING_ORDER) {
    const count = saved?.[stat];
    if (Number.isInteger(count) && count! > 0) points[stat] = Math.min(count!, MAX_POINTS);
  }
  const share = Math.min(1, MAX_ALL_POINTS / countAll(points));
  for (const stat of TRAINING_ORDER) {
    if (points[stat]) points[stat] = Math.floor(points[stat] * share);
  }
  return points;
}

/** One more point in each stat where the loser is better: baseline/mechanic/training-points. */
export function pointsAfterWin(
  points: TrainingPoints,
  winner: MonsterStatsSnapshot,
  loser: MonsterStatsSnapshot,
): TrainingPoints {
  const after = { ...points };
  let all = countAll(points);
  for (const stat of TRAINING_ORDER) {
    const count = after[stat] ?? 0;
    if (loser[stat] <= winner[stat] || count >= MAX_POINTS || all >= MAX_ALL_POINTS) continue;
    after[stat] = count + 1;
    all++;
  }
  return after;
}

export function statsAt(
  slug: string,
  level: number,
  traits: Traits,
  raised: RaisedStats = {},
  training: TrainingPoints = {},
): MonsterStatsSnapshot {
  const { hp, ...others } = MONSTERS[slug].baseStats;
  const shape = { maxHp: hp, ...others };
  // The cold one first, as upstream: each step rounds.
  const tastes: Taste[] = [];
  if (traits.cold) tastes.push(COLD_TASTES[traits.cold]);
  if (traits.warm) tastes.push(WARM_TASTES[traits.warm]);
  return fromEachStat((stat) => {
    const trained = Math.floor((training[stat] ?? 0) * (level / 100));
    const beforeTastes =
      shape[stat] * (level + 7) + traits.individual[stat] + trained + (raised[stat] ?? 0);
    return tastes
      .filter((taste) => taste.stat === stat)
      .reduce((value, { factor }) => roundHalfToEven(value * factor), beforeTastes);
  });
}

/**
 * For a monster saved before there were traits. The same seed gives the same traits. No stat gets lower: the random
 * part makes up for the cold taste, or there is no cold taste.
 */
export function traitsForOldMonster(slug: string, level: number, seed: string): Traits {
  const traits = drawTraits(slug, seededRandom(seed));
  const { stat } = COLD_TASTES[traits.cold!];
  const before = statsAt(slug, level, PLAIN_TRAITS)[stat];
  for (let value = traits.individual[stat]; value <= MAX_INDIVIDUAL; value++) {
    const lifted = { ...traits, individual: { ...traits.individual, [stat]: value } };
    if (statsAt(slug, level, lifted)[stat] >= before) return lifted;
  }
  return { ...traits, cold: null };
}

/** FNV-1a makes a number of the text, and mulberry32 a row of random numbers from it. */
function seededRandom(seed: string): () => number {
  let state = 0x811c9dc5;
  for (const char of seed) state = Math.imul(state ^ char.codePointAt(0)!, 0x01000193);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
