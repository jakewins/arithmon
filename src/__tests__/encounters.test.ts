import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  chancePerStep,
  getEncounterTable,
  isDaytime,
  rollEncounter,
  rollStep,
} from "../game/data/encounters";
import type { ConditionDef } from "../game/event/types";
import { ENCOUNTER_TABLES } from "../game/data/generated/encounters";
import { MONSTERS } from "../game/data/monsters";
import { RUN_SPEED } from "../game/world/walker";

/** mulberry32: the same numbers on each run. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function countBy(values: (string | number)[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const v of values) counts[v] = (counts[v] ?? 0) + 1;
  return counts;
}

/** Off by at most four standard errors. */
function expectShare(hits: number, of: number, share: number): void {
  expect(Math.abs(hits / of - share)).toBeLessThan(4 * Math.sqrt((share * (1 - share)) / of));
}

describe("rollStep", () => {
  // The numbers are those of baseline/mechanic/random-encounters.
  it.each([
    { time: "day", daytime: true, levels: [2, 3, 4], seed: 1 },
    { time: "night", daytime: false, levels: [3, 4, 5], seed: 2 },
  ])("gives upstream's monsters on Route 1 by $time", ({ daytime, levels, seed }) => {
    const table = getEncounterTable("spyder_route1")!;
    const random = seeded(seed);
    const steps = 50_000;
    const met = Array.from({ length: steps }, () => rollStep(table, 11, daytime, random)).filter(
      (m) => m !== null,
    );
    expectShare(met.length, steps, 0.11);

    const species = countBy(met.map((m) => m.slug));
    expect(Object.keys(species).sort()).toEqual(["aardorn", "cataspike", "pairagrin"]);
    for (const count of Object.values(species)) expectShare(count, met.length, 1 / 3);

    const byLevel = countBy(met.map((m) => m.level));
    expect(Object.keys(byLevel).map(Number)).toEqual(levels);
    for (const count of Object.values(byLevel)) expectShare(count, met.length, 1 / 3);
  });

  it("weighs the rows by their rate", () => {
    const table = getEncounterTable("spyder_route3")!;
    const random = seeded(3);
    const met = Array.from({ length: 20_000 }, () => rollStep(table, 100, true, random)!.slug);
    expectShare(countBy(met).squabbit, met.length, 1 / 10);
  });

  it("never attacks if no row applies at this time", () => {
    const nightOnly = getEncounterTable("spyder_route1")!.filter((e) => !e.daytime);
    expect(rollStep(nightOnly, 100, true)).toBeNull();
    expect(() => rollEncounter(nightOnly, true)).toThrow("time of day");
  });
});

describe("chancePerStep", () => {
  const is = (type: string, ...args: string[]): ConditionDef => ({ operator: "is", type, args });
  const moving = is("check_char_parameter", "player", "moving", "1");

  it("is the event's own chance in grass, and 1 in 100 if it gives none", () => {
    const grass = [is("char_at", "player"), is("char_moved", "player")];
    expect(chancePerStep(11, grass)).toBe(11);
    expect(chancePerStep(undefined, grass)).toBe(1);
    expect(chancePerStep(11, grass, RUN_SPEED)).toBe(11);
  });

  it("is upstream's 9% a step in zones that roll while the player moves", () => {
    expect(chancePerStep(0.6, [moving])).toBeCloseTo(9.18, 2);
    // Upstream met a monster in 1,489 of 16,000 steps: baseline/mechanic/random-encounters, B10.
    expectShare(1489, 16_000, chancePerStep(0.6, [moving]) / 100);
  });

  it("is lower for a run step there, which has 9 of upstream's updates and not 16", () => {
    expect(chancePerStep(0.6, [moving], RUN_SPEED)).toBeCloseTo(5.27, 2);
  });
});

describe("encounter tables", () => {
  it("name only monsters that we have, by day and by night", () => {
    for (const [slug, table] of Object.entries(ENCOUNTER_TABLES)) {
      expect(table.filter((e) => !MONSTERS[e.slug]).map((e) => e.slug)).toEqual([]);
      for (const daytime of [true, false]) {
        expect(rollStep(table, 100, daytime), `${slug} daytime=${daytime}`).not.toBeNull();
      }
    }
  });

  it("exist for each random_encounter in our maps", () => {
    const dir = "public/assets/events";
    const used = readdirSync(dir)
      .filter((f) => f.endsWith(".yaml"))
      .flatMap((f) => [
        ...readFileSync(`${dir}/${f}`, "utf8").matchAll(/- random_encounter (\w+)/g),
      ])
      .map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((slug) => !getEncounterTable(slug))).toEqual([]);
  });
});

describe("isDaytime", () => {
  it.each([
    ["dawn", true],
    ["morning", true],
    ["day", true],
    ["dusk", false],
    ["night", false],
  ])("maps timeStage %s -> daytime %s", (stage, expected) => {
    expect(isDaytime(stage)).toBe(expected);
  });
});

describe("monster art", () => {
  it("has a battle sheet for each monster", () => {
    const missing = Object.keys(MONSTERS).filter(
      (slug) => !existsSync(`public/assets/sprites/battle/${slug}-sheet.png`),
    );
    expect(missing).toEqual([]);
  });
});
