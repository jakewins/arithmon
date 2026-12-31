import type { ElementSlug } from "./elements";
import { MONSTERS, SHAPES } from "./generated/monsters";

export { MONSTERS };

export interface MonsterBaseStats {
  hp: number;
  melee: number;
  ranged: number;
  armor: number;
  dodge: number;
  speed: number;
}

export type ShapeSlug = keyof typeof SHAPES;

export type Gender = "male" | "female" | "neuter";

type Comparison = "equals" | "greater_than";

/** One way to evolve. Every cause that is set must hold. Upstream takes the first that does. */
export interface MonsterEvolution {
  species: string;
  level?: number;
  /** Using one of these items. If an item leads to several species, the number is the weight. */
  items?: Record<string, number>;
  gender?: "male" | "female";
  element?: ElementSlug;
  /** The player is in a building. */
  inside?: boolean;
  /** Someone in the party knows this technique. */
  technique?: string;
  bond?: { comparison: Comparison; value: number };
  stats?: { stat: "speed" | "dodge"; comparison: Comparison; than: "speed" | "dodge" };
  variables?: { key: string; value: string }[];
  /** Monsters that must be in the party, and how many. */
  party?: Record<string, number>;
}

/** A record of generated/monsters.ts, which scripts/campaign/generate-monsters.ts writes. */
export interface MonsterDef {
  slug: string;
  name: string;
  /** One or two elements. The first is the primary one. */
  types: [ElementSlug] | [ElementSlug, ElementSlug];
  /** The stats of the body shape. */
  baseStats: MonsterBaseStats;
  catchRate: number;
  /** Lowest and highest. Each throw picks a number between them. */
  catchResistance: [min: number, max: number];
  moveset: { slug: string; learnedAt: number }[];
  evolutions: MonsterEvolution[];
  /** Upstream's number of the monster. */
  txmnId: number;
  /** `cat_<species>` is the message with the species name. */
  species: string;
  shape: ShapeSlug;
  /** How far it has evolved. */
  stage: "basic" | "stage1" | "stage2" | "standalone";
  /** One of these, each as likely as the others. */
  genders: Gender[];
  heightCm: number;
  weightKg: number;
  /** Message with the description. */
  descriptionKey: string;
}

/** The species that this monster becomes by level alone. The other causes are for STORY-0258. */
export function evolutionAtLevel(def: MonsterDef, level: number): string | undefined {
  return def.evolutions.find((e) => {
    const levelOnly = Object.keys(e).every((cause) => cause === "species" || cause === "level");
    return levelOnly && e.level !== undefined && level >= e.level;
  })?.species;
}
