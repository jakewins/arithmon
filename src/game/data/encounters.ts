import type { ConditionDef } from "../event/types";
import { WALK_SPEED } from "../world/walker";
import { ENCOUNTER_TABLES } from "./generated/encounters";

/** A row of generated/encounters.ts, which scripts/campaign/generate-monsters.ts writes. */
export interface EncounterEntry {
  slug: string;
  minLevel: number;
  maxLevel: number;
  /** Share among the rows that apply now. It does not change the chance of a battle. */
  weight: number;
  /** True: only by day. False: only by night. */
  daytime?: boolean;
  /** Factor on the experience that the monster gives. */
  expModifier: number;
  /** Items it may hold. No campaign table has any. */
  heldItems?: { slug: string; weight: number }[];
}

export interface WildMonster {
  slug: string;
  level: number;
  expModifier: number;
}

/** Upstream's chance when an event gives none. */
const DEFAULT_CHANCE = 1;

/** Upstream updates 60 times a second, whatever the frame rate of the screen is. */
const UPDATES_PER_SECOND = 60;

/** Get an encounter table by upstream's slug, or undefined if there is none. */
export function getEncounterTable(slug: string): EncounterEntry[] | undefined {
  return ENCOUNTER_TABLES[slug];
}

function pickMonster(rows: EncounterEntry[], random: () => number): WildMonster {
  let left = random() * rows.reduce((sum, e) => sum + e.weight, 0);
  const row = rows.find((e) => (left -= e.weight) < 0) ?? rows[rows.length - 1];
  const levels = row.maxLevel - row.minLevel + 1;
  return {
    slug: row.slug,
    level: row.minLevel + Math.floor(random() * levels),
    expModifier: row.expModifier,
  };
}

const rowsAt = (table: EncounterEntry[], daytime?: boolean) =>
  table.filter((e) => daytime === undefined || e.daytime === undefined || e.daytime === daytime);

/**
 * Roll once, for one completed step: the monster that attacks, or null.
 * `chance` is out of 100, from `chancePerStep`.
 */
export function rollStep(
  table: EncounterEntry[],
  chance: number,
  daytime: boolean,
  random: () => number = Math.random,
): WildMonster | null {
  const rows = rowsAt(table, daytime);
  if (rows.length === 0 || random() * 100 >= chance) return null;
  return pickMonster(rows, random);
}

/**
 * The chance out of 100 for one step, in a zone with these conditions. Upstream rolls once a step if
 * the zone has `char_moved`, and on every update if it only asks that the player is moving. `speed` is in tiles a second,
 * and `share` the part of the updates on which the other conditions hold.
 */
export function chancePerStep(
  chance: number | undefined,
  conditions: ConditionDef[],
  speed = WALK_SPEED,
  share = 1,
): number {
  const perRoll = chance || DEFAULT_CHANCE;
  const rollsOnce = conditions.some((c) => c.type === "char_moved");
  const rollsWhileMoving = conditions.some(
    (c) => c.operator === "is" && c.type === "check_char_parameter" && c.args[1] === "moving",
  );
  if (rollsOnce || !rollsWhileMoving) return perRoll;
  return 100 * (1 - (1 - perRoll / 100) ** Math.ceil((UPDATES_PER_SECOND * share) / speed));
}

/** Half if the zone wants a background that changes with another, frame by frame. `environments` is from the engine. */
export function shareOfFrames(conditions: ConditionDef[], environments: string[] = []): number {
  const wanted = conditions.find((c) => c.operator === "is" && c.type === "environment_is");
  if (!wanted || environments.length === 0) return 1;
  return environments.filter((name) => name === wanted.args[0]).length / environments.length;
}

/** Pick a monster without rolling for the chance first. */
export function rollEncounter(table: EncounterEntry[], daytime?: boolean): WildMonster {
  const rows = rowsAt(table, daytime);
  if (rows.length === 0) throw new Error("No monster of this table appears at this time of day");
  return pickMonster(rows, Math.random);
}

/**
 * QA-only overrides for `random_encounter`:
 *   - `forceRoll`: skip the per-step probability check and ALWAYS trigger
 *     an encounter (lets tests fire a wild battle deterministically).
 *   - `suppress`: skip the probability check and NEVER trigger (lets tests
 *     drive cutscenes that overlap a grass tile without race-condition flakes
 *     when both events live on the same trigger column).
 * Reset both to `false` after the test to avoid leaking into adjacent runs.
 */
export const encounterDebugFlags = { forceRoll: false, suppress: false };
