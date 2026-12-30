/** What upstream's fishing rods catch, as encounter tables. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { EncounterEntry } from "../../src/game/data/encounters";
import { MOD, readDb } from "./upstream";

interface Rod {
  level_bounds: [number, number];
  exp_req_mod: number;
  stages: string[];
  shapes: string[];
  shape_weights: Record<string, number>;
}

/** Undefined if this item is not in upstream's list of rods. */
export function fishingTable(item: string): EncounterEntry[] | undefined {
  const rods = parse(readFileSync(join(MOD, "../fishing.yaml"), "utf8")) as Record<string, Rod>;
  const rod = rods[item];
  if (!rod) return undefined;
  const [minLevel, maxLevel] = rod.level_bounds;
  return [...readDb<{ slug: string; stage: string; shape: string }>("monster").values()]
    .filter(({ stage, shape }) => rod.stages.includes(stage) && rod.shapes.includes(shape))
    .map(({ slug, shape }) => ({
      ...{ slug, minLevel, maxLevel, weight: rod.shape_weights[shape] ?? 1 },
      expModifier: rod.exp_req_mod,
    }))
    .sort((a, b) => (a.slug < b.slug ? -1 : 1));
}
