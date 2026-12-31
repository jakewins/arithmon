/**
 * Writes the campaign's monsters, encounter tables, techniques and statuses from upstream's records, and copies the monsters'
 * battle sheets:
 *
 *   npx tsx scripts/campaign/generate-monsters.ts          write them
 *   npx tsx scripts/campaign/generate-monsters.ts --check  fail if a file is out of date
 *
 * The slugs come from board/campaign/inventory.json, which follows the campaign's events.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { parse } from "yaml";
import type { MonsterEvolution, MonsterDef } from "../../src/game/data/monsters";
import type { EncounterEntry } from "../../src/game/data/encounters";
import type { ElementSlug } from "../../src/game/data/elements";
import type { StatusRecord } from "../../src/game/data/statuses";
import {
  techniqueKey,
  type TechniqueEffect,
  type TechniqueRecord,
} from "../../src/game/data/techniques";
import { fishingTable } from "./fishing";
import { readMessages } from "./ours";
import { MOD, ROOT, readDb } from "./upstream";

type Fields = Record<string, unknown>;

interface MonsterRecord {
  slug: string;
  species: string;
  stage: string;
  types: string[];
  shape: string;
  catch_rate: number;
  lower_catch_resistance: number;
  upper_catch_resistance: number;
  txmn_id: number;
  height: number;
  gender_weights: Record<string, number>;
  weight: number;
  moveset: { technique: string; level_learned: number; learning_method?: string }[];
  evolutions: Fields[];
  history?: { slug: string; evolves_into?: string[] }[];
  tags: string[];
}
interface EncounterRecord {
  slug: string;
  monsters: Fields[];
}
interface Part {
  type: string;
  parameters?: string[];
  operator?: string;
}
interface UpstreamTechnique {
  slug: string;
  types: string[];
  range: string;
  power: number;
  accuracy: number;
  potency: number;
  healing_power?: number;
  speed: string;
  recharge: number;
  effects: Part[];
  conditions?: Part[];
  target: Record<string, boolean>;
  use_success: string | null;
  use_failure: string | null;
}
interface UpstreamStatus {
  slug: string;
  category: string;
  effects: Part[];
  on_positive_status?: string;
  on_negative_status?: string;
  duration?: number;
  bond?: boolean;
  behaviors: { persists_after_combat?: boolean };
  stat_modifiers?: Record<string, { value: number; operation: string }>;
  modifiers: { attribute: string; values: string[]; multiplier: number }[];
  use_success: string | null;
}
interface ShapeRecord {
  slug: string;
  attributes: Record<"hp" | "melee" | "ranged" | "armour" | "dodge" | "speed", number>;
}

/** Stops on a field we do not port, so that a new pin cannot lose data in silence. */
function rejectUnknown(record: Fields, known: string[], where: string): void {
  const unknown = Object.keys(record).filter((k) => !known.includes(k));
  if (unknown.length) throw new Error(`${where}: fields not ported: ${unknown.join(", ")}`);
}

function toEvolution(e: Fields, where: string): MonsterEvolution {
  const { monster_slug, at_level, item, gender, element, inside, tech, bond, ...rest } = e;
  const { stats, variables, party_conditions, ...unknown } = rest;
  rejectUnknown(unknown, [], where);
  const party = party_conditions as Fields | undefined;
  if (party) rejectUnknown(party, ["monster_slugs"], `${where} party`);
  const compared = stats as Record<string, string> | undefined;
  if (compared) {
    rejectUnknown(compared, ["stat_type", "comparison", "target_stat"], `${where} stats`);
  }
  return {
    species: monster_slug,
    level: at_level,
    items: item,
    gender,
    element,
    inside,
    technique: tech && techniqueKey(tech as string),
    bond,
    stats: compared && {
      stat: compared.stat_type,
      comparison: compared.comparison,
      than: compared.target_stat,
    },
    variables,
    party: party?.monster_slugs,
  } as MonsterEvolution;
}

function toMonster(up: MonsterRecord, names: Map<string, string>, slugs: string[]): MonsterDef {
  const name = names.get(up.slug);
  if (!name) throw new Error(`${up.slug}: no name in base.po`);
  if (up.moveset.some((m) => m.learning_method && m.learning_method !== "fallback")) {
    throw new Error(`${up.slug}: a way of learning techniques that is not ported`);
  }
  const genders = Object.keys(up.gender_weights);
  if (Object.values(up.gender_weights).some((weight) => weight !== 1 / genders.length)) {
    throw new Error(`${up.slug}: its genders are not equally likely`);
  }
  return {
    slug: up.slug,
    name,
    types: up.types as MonsterDef["types"],
    baseStats: `SHAPES.${up.shape}` as unknown as MonsterDef["baseStats"],
    catchRate: up.catch_rate,
    catchResistance: [up.lower_catch_resistance, up.upper_catch_resistance],
    // `struggle` is the only fallback. The machine knows it.
    moveset: up.moveset
      .filter((m) => m.learning_method !== "fallback")
      .map((m) => ({ slug: techniqueKey(m.technique), learnedAt: m.level_learned })),
    evolutions: up.evolutions.map((e) => toEvolution(e, up.slug)),
    evolvesFrom: (up.history ?? [])
      .filter(({ slug, evolves_into }) => slugs.includes(slug) && evolves_into?.includes(up.slug))
      .map(({ slug }) => slug),
    txmnId: up.txmn_id,
    species: up.species,
    shape: up.shape as MonsterDef["shape"],
    stage: up.stage as MonsterDef["stage"],
    tags: up.tags,
    genders: genders as MonsterDef["genders"],
    heightCm: up.height,
    weightKg: up.weight,
    descriptionKey: `${up.slug}_description`,
  };
}

function toEncounterEntry(row: Fields, where: string): EncounterEntry {
  const known = ["monster", "encounter_rate", "level_range", "variables", "exp_req_mod"];
  rejectUnknown(row, [...known, "held_items"], where);
  const variables = row.variables as { key: string; value: string }[];
  if (variables.some((v) => v.key !== "daytime")) throw new Error(`${where}: unknown condition`);
  const held = row.held_items as { item_slug: string; probability: number }[];
  const [minLevel, maxLevel] = row.level_range as [number, number];
  return {
    slug: row.monster as string,
    minLevel,
    maxLevel,
    weight: row.encounter_rate as number,
    daytime: variables.length ? variables[0].value === "true" : undefined,
    expModifier: row.exp_req_mod as number,
    heldItems: held.length
      ? held.map((h) => ({ slug: h.item_slug, weight: h.probability }))
      : undefined,
  };
}

/** Upstream's SpeedLabel in tuxemon/db.py. */
const SPEEDS = "extremely_slow very_slow slow normal fast very_fast extremely_fast".split(" ");

const RANGES = ["melee", "touch", "ranged", "reach", "reliable", "special"];

/** Each status that a technique of the campaign gives. */
const STATUSES = (
  "blinded burn chargedup charging charmed confused diehard elementalshield enraged exhausted feedback festering " +
  "flinching focused grabbed hardshell harpooned lifeleech lockdown noddingoff poison prickly recover retaliate " +
  "revenge slow sniping softened stuck wild"
).split(" ");

/** Upstream's targets. Each side has one monster in battle, so a team is that monster. */
const TARGETS: Record<string, "user" | "foe"> = {
  own_monster: "user",
  own_team: "user",
  enemy_monster: "foe",
  enemy_team: "foe",
};

function partText({ type, parameters = [], operator }: Part): string {
  return [operator, type, ...parameters].filter(Boolean).join(" ");
}

function toTargets(text: string): ("user" | "foe")[] {
  return text.split(":").map((t) => find(new Map(Object.entries(TARGETS)), t));
}

function toEffect(part: Part): TechniqueEffect | null {
  const { type, parameters = [] } = part;
  const [first, second] = parameters;
  switch (type) {
    case "damage":
      return { kind: "damage" };
    case "splash":
      return { kind: "splash", divisor: Number(first) };
    case "healing":
      return { kind: "heal" };
    case "prop_healing":
      if (first !== "own_monster") break;
      return { kind: "healShare", share: Number(second) };
    case "give":
      if (!STATUSES.includes(first)) break;
      return { kind: "status", status: first, targets: toTargets(second) };
    case "switch":
      return {
        kind: "element",
        element: second as ElementSlug | "random",
        targets: toTargets(first),
      };
    case "photogenesis":
      return { kind: "sunHeal" };
    case "remove":
      return { kind: "cure", which: first as "all", targets: toTargets(second) };
    case "multiattack":
      return { kind: "multi", times: Number(first) };
    case "disappear":
      return { kind: "hide", landing: techniqueKey(first) };
    case "appear":
      return null; // Whoever hides always comes back.
    case "foresight":
      return { kind: "foresight", turns: Number(first) };
    case "money":
      return { kind: "money" };
    case "sacrifice":
      return { kind: "sacrifice", share: Number(first) };
    case "prop_damage":
      return { kind: "damageShare", share: Number(second), targets: toTargets(first) };
    case "reverse":
      return { kind: "ownElements", targets: toTargets(first) };
    case "transfer":
      if (second !== "user_to_target") break;
      return { kind: "passOn", status: first };
    case "cooldown_modifier":
      if (parameters.join(" ") !== "own_monster 0 sort damage") break;
      return { kind: "recharge" };
    case "scope":
      return { kind: "scope" };
  }
  throw new Error(`Unknown effect: ${partText(part)}`);
}

/**
 * A good status from a technique that is aimed at its user is for the user, also if the record names the foe.
 * See baseline/battle/technique-special-effects B13.
 */
function aimed(effect: TechniqueEffect, { target }: UpstreamTechnique, good: Set<string>) {
  const isForUser = target.own_monster && !target.enemy_monster && !target.enemy_team;
  if (effect.kind !== "status" || !isForUser || !good.has(effect.status)) return effect;
  return { ...effect, targets: ["user" as const] };
}

/** Upstream's conditions are all about a status of the foe. */
function toCondition({ type, parameters = [], operator }: Part): FoeCondition {
  if (type !== "status" || parameters.length !== 1) throw new Error(`Unknown condition: ${type}`);
  return { status: parameters[0], isPresent: operator === "is" };
}

/** What each technique says. Only the others have their own text. */
const COMMON_TEXTS = [null, "combat_miss"];

function toTechnique(
  up: UpstreamTechnique,
  names: Map<string, string>,
  good: Set<string>,
): TechniqueRecord {
  const textOf = (key: string | null) => (COMMON_TEXTS.includes(key) ? undefined : names.get(key!));
  const name = names.get(up.slug);
  if (!name) throw new Error(`${up.slug}: no name in base.po`);
  if (!SPEEDS.includes(up.speed)) throw new Error(`${up.slug}: unknown speed ${up.speed}`);
  if (!RANGES.includes(up.range)) throw new Error(`${up.slug}: unknown range ${up.range}`);
  return {
    slug: techniqueKey(up.slug),
    name,
    types: up.types as TechniqueRecord["types"],
    range: up.range as TechniqueRecord["range"],
    power: up.power,
    accuracy: up.accuracy,
    potency: up.potency,
    healingPower: up.healing_power ?? 0,
    speed: SPEEDS.indexOf(up.speed) - 3,
    recharge: up.recharge,
    successText: textOf(up.use_success),
    failText: textOf(up.use_failure),
    effects: up.effects.flatMap((e) => toEffect(e) ?? []).map((e) => aimed(e, up, good)),
    foeConditions: up.conditions?.map(toCondition),
  };
}

function techniquesSource(slugs: string[]): string {
  const db = readDb<UpstreamTechnique>("technique");
  const names = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  const statuses = [...readDb<UpstreamStatus>("status").values()];
  const good = new Set(statuses.filter((s) => s.category === "positive").map((s) => s.slug));
  // Also those that others end with, which no monster learns.
  const landings = slugs
    .flatMap((slug) => find(db, slug).effects)
    .flatMap(({ type, parameters }) => (type === "disappear" ? parameters! : []));
  const all = [...new Set([...slugs, ...landings])].sort();
  const records = all.map((slug) => toTechnique(find(db, slug), names, good));
  return `${HEADER}
    import type { TechniqueRecord } from "../techniques";

    export const TECHNIQUE_RECORDS: TechniqueRecord[] = ${JSON.stringify(records)};`;
}

function toStatus(up: UpstreamStatus, names: Map<string, string>): StatusRecord {
  const { effects, stat_modifiers: stats = {} } = up;
  if (Object.values(stats).some((s) => s.operation !== "*")) throw new Error(`${up.slug}: not *`);
  if (up.modifiers.some((m) => m.attribute !== "type")) throw new Error(`${up.slug}: not a type`);
  const factors = up.modifiers.flatMap((m) => m.values.map((type) => [type, m.multiplier]));
  const [amount, words] = effects.find((e) => e.parameters)?.parameters ?? [];
  const ranges = words?.split(":").filter((w) => RANGES.includes(w));
  return {
    slug: up.slug,
    name: find(names, up.slug),
    category: up.category as StatusRecord["category"],
    text: find(names, up.use_success!),
    onPositive: up.on_positive_status as StatusRecord["onPositive"],
    onNegative: up.on_negative_status as StatusRecord["onNegative"],
    duration: up.duration,
    persists: up.behaviors.persists_after_combat,
    isBond: up.bond,
    amount: amount === undefined ? undefined : Number(amount),
    loss: Number(words) || undefined,
    ranges: (ranges?.length ? ranges : undefined) as StatusRecord["ranges"],
    typeFactors: factors.length ? Object.fromEntries(factors) : undefined,
    stats: Object.fromEntries(
      Object.entries(stats).map(([stat, { value }]) => [stat === "armour" ? "armor" : stat, value]),
    ),
  };
}

function statusesSource(): string {
  const db = readDb<UpstreamStatus>("status");
  const names = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  const records = STATUSES.map((slug): [string, unknown] => [
    slug,
    toStatus(find(db, slug), names),
  ]);
  return `${HEADER}
    import type { StatusRecord } from "../statuses";

    export const STATUSES: Record<string, StatusRecord> = ${record(records)};`;
}

function record(entries: [string, unknown][]): string {
  const text = JSON.stringify(Object.fromEntries(entries));
  return text.replace(/"(SHAPES\.\w+)"/g, "$1");
}

function find<T>(records: Map<string, T>, slug: string): T {
  const found = records.get(slug);
  if (!found) throw new Error(`${slug}: upstream has no such record`);
  return found;
}

const HEADER = "// Written by scripts/campaign/generate-monsters.ts from upstream. Do not edit.\n";

function monstersSource(slugs: string[]): string {
  const db = readDb<MonsterRecord>("monster");
  const names = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  const shapes = parse(readFileSync(join(MOD, "db/shape/shapes.yaml"), "utf8")) as ShapeRecord[];
  // Upstream gives 0 to monsters without a number. They come last in the journal.
  const order = (m: MonsterRecord) => m.txmn_id || Infinity;
  const ups = slugs
    .map((s) => find(db, s))
    .sort((a, b) => order(a) - order(b) || (a.slug < b.slug ? -1 : 1));
  const stats = shapes.map(({ slug, attributes: { armour, ...a } }): [string, unknown] => [
    slug,
    { hp: a.hp, melee: a.melee, ranged: a.ranged, armor: armour, dodge: a.dodge, speed: a.speed },
  ]);
  return `${HEADER}
    import type { MonsterBaseStats, MonsterDef } from "../monsters";

    export const SHAPES = ${record(stats)} as const satisfies Record<string, MonsterBaseStats>;

    export const MONSTERS: Record<string, MonsterDef> = ${record(
      ups.map((up) => [up.slug, toMonster(up, names, slugs)]),
    )};`;
}

function encountersSource(slugs: string[], items: string[]): string {
  const db = readDb<EncounterRecord>("encounter");
  const tables = [...slugs].sort().map((slug): [string, unknown] => {
    const { monsters, ...rest } = find(db, slug);
    rejectUnknown(rest, ["slug"], slug);
    return [slug, monsters.map((row) => toEncounterEntry(row, slug))];
  });
  for (const item of items) {
    const caught = fishingTable(item);
    if (caught) tables.push([item, caught]);
  }
  return `${HEADER}
    import type { EncounterEntry } from "../encounters";

    export const ENCOUNTER_TABLES: Record<string, EncounterEntry[]> = ${record(tables)};`;
}

async function main(): Promise<void> {
  const inventory = JSON.parse(
    readFileSync(join(ROOT, "board/campaign/inventory.json"), "utf8"),
  ) as { catalog: Record<"monsters" | "encounters" | "items" | "techniques", { slug: string }[]> };
  const slugsOf = (kind: keyof typeof inventory.catalog) =>
    inventory.catalog[kind].map((e) => e.slug);

  const monsters = slugsOf("monsters");
  const data = "src/game/data/generated";
  const sources = {
    [`${data}/monsters.ts`]: monstersSource(monsters),
    [`${data}/encounters.ts`]: encountersSource(slugsOf("encounters"), slugsOf("items")),
    [`${data}/techniques.ts`]: techniquesSource(slugsOf("techniques")),
    [`${data}/statuses.ts`]: statusesSource(),
  };
  const files = new Map<string, Buffer>();
  for (const [path, source] of Object.entries(sources)) {
    const options = await resolveConfig(join(ROOT, path));
    files.set(path, Buffer.from(await format(source, { ...options, parser: "typescript" })));
  }
  for (const slug of monsters) {
    const sheet = `sprites/battle/${slug}-sheet.png`;
    files.set(`public/assets/${sheet}`, readFileSync(join(MOD, "gfx", sheet)));
  }

  mkdirSync(join(ROOT, data), { recursive: true });
  for (const [path, content] of files) {
    const to = join(ROOT, path);
    if (existsSync(to) && readFileSync(to).equals(content)) continue;
    if (process.argv.includes("--check")) {
      console.error(`${path} is out of date`);
      process.exitCode = 1;
    } else {
      writeFileSync(to, content);
      console.log(`wrote ${path}`);
    }
  }
}

void main();
