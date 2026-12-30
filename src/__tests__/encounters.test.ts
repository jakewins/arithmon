import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getEncounterTable, isDaytime, rollEncounter, rollStep } from "../game/data/encounters";
import { ENCOUNTER_TABLES } from "../game/data/generated/encounters";
import { MONSTERS } from "../game/data/monsters";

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

  it("uses a chance of 1 in 100 if the event gives none", () => {
    const table = getEncounterTable("spyder_route4")!;
    expect(rollStep(table, undefined, true, () => 0.0099)).not.toBeNull();
    expect(rollStep(table, undefined, true, () => 0.0101)).toBeNull();
  });

  it("never attacks if no row applies at this time", () => {
    const nightOnly = getEncounterTable("spyder_route1")!.filter((e) => !e.daytime);
    expect(rollStep(nightOnly, 100, true)).toBeNull();
    expect(() => rollEncounter(nightOnly, true)).toThrow("time of day");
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
