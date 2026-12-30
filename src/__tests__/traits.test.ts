import { beforeEach, describe, expect, it } from "vitest";
import "../game/event/engine";
import { createAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS, statsAt, type StatName, type Traits } from "../game/model/traits";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";

const STATS: StatName[] = ["maxHp", "armor", "dodge", "melee", "ranged", "speed"];
beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
});

const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };

describe("the values of a monster", () => {
  // What upstream's running game gave for a Rockitten: baseline/mechanic/taste B1 and B2.
  it.each<[Partial<Traits>, StatName, number, number]>([
    [{}, "melee", 96, 456],
    [{ warm: "peppy" }, "speed", 92, 439],
    [{ warm: "salty" }, "melee", 106, 502],
    [{ warm: "hearty" }, "armor", 53, 251],
    [{ warm: "zesty" }, "ranged", 53, 251],
    [{ warm: "refined" }, "dodge", 106, 502],
    [{ warm: "savory" }, "maxHp", 63, 299],
    [{ cold: "mild" }, "speed", 76, 359],
    [{ cold: "sweet" }, "melee", 86, 410],
    [{ cold: "soft" }, "armor", 43, 205],
    [{ cold: "flakey" }, "ranged", 43, 205],
    [{ cold: "dry" }, "dodge", 86, 410],
    [{ cold: "bland" }, "maxHp", 57, 271],
    [{ warm: "salty", cold: "sweet" }, "melee", 95, 451],
  ])("with %j, %s is %i at level 5 and %i at level 50", (tastes, stat, at5, at50) => {
    const traits = { ...PLAIN_TRAITS, ...tastes };
    expect([5, 50].map((level) => statsAt("rockitten", level, traits)[stat])).toEqual([at5, at50]);
    const others = STATS.filter((s) => s !== stat);
    const plain = statsAt("rockitten", 5, PLAIN_TRAITS);
    for (const s of others) expect(statsAt("rockitten", 5, traits)[s]).toBe(plain[s]);
  });

  // B3 and B4.
  it("has a random part from 0 to 15 and two tastes, of which those for health are rarer", () => {
    const all = Array.from({ length: 6000 }, () => Monster.spawn("rockitten", 5).traits);
    for (const stat of STATS) {
      const parts = new Set(all.map(({ individual }) => individual[stat]));
      expect([...parts].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
    }
    const count = (taste: string) =>
      all.filter(({ warm, cold }) => warm === taste || cold === taste).length;
    for (const common of ["peppy", "salty", "hearty", "zesty", "refined", "mild", "dry"]) {
      expect(Math.abs(count(common) - 1111)).toBeLessThan(200);
    }
    for (const rare of ["savory", "bland"]) {
      expect(Math.abs(count(rare) - 444)).toBeLessThan(130);
    }
  });

  it("keeps its traits when it gains levels, evolves, and is saved", () => {
    resetGame();
    const monster = Monster.spawn("nut", 5);
    const { traits } = monster;
    monster.addXp(20 ** 3);
    expect(monster).toMatchObject(statsAt("nut", monster.level, traits));
    session.player.monsters = [monster];
    createAction("evolution", []).start({ session } as EventContext);
    const [evolved] = session.player.monsters;
    expect(evolved.slug).toBe("bolt");

    saveGame(1, here);
    resetGame();
    loadGame(1);
    const [loaded] = session.player.monsters;
    expect(loaded.traits).toEqual(traits);
    expect(loaded).toMatchObject(statsAt(evolved.slug, evolved.level, traits));
  });
});

describe("a monster of a save from before the traits", () => {
  interface Old {
    slug: string;
    level: number;
    currentHp: number;
  }

  function loadOld(party: Old[], player = "Frodo"): Monster[] {
    resetGame();
    session.player.name = player;
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.monsters = party.map((m) => ({ ...m, totalXp: m.level ** 3, techniques: [] }));
    const text = JSON.stringify(save);
    localStorage.setItem("arithmon_save", text);
    expect(loadGame(1)).toBe(true);
    expect(localStorage.getItem("arithmon_save")).toBe(text);
    return session.player.monsters;
  }

  it("gets the same traits on each load, also in another place of the party", () => {
    const [nut, budaye] = [
      { slug: "nut", level: 7, currentHp: 20 },
      { slug: "budaye", level: 9, currentHp: 20 },
    ];
    const first = loadOld([nut, budaye]).map((m) => m.traits);
    expect(loadOld([nut, budaye]).map((m) => m.traits)).toEqual(first);
    expect(loadOld([budaye, nut]).map((m) => m.traits)).toEqual([...first].reverse());
    const twins = loadOld([nut, nut]);
    expect(twins[1].traits).not.toEqual(twins[0].traits);
  });

  it("has no value lower than before, and the same share of health", () => {
    let withoutCold = 0;
    for (const slug of ["budaye", "nut", "rockitten", "cardiling"]) {
      for (const level of [2, 7, 9, 30, 100]) {
        for (let i = 0; i < 40; i++) {
          const before = statsAt(slug, level, PLAIN_TRAITS);
          const old = (currentHp: number) => ({ slug, level, currentHp });
          const half = Math.floor(before.maxHp / 2);
          const party = loadOld([before.maxHp, half, 1, 0].map(old), `Player ${i}`);
          for (const [index, monster] of party.entries()) {
            for (const stat of STATS) expect(monster[stat]).toBeGreaterThanOrEqual(before[stat]);
            if (!monster.traits.cold) withoutCold++;
            if (index === 0) expect(monster.currentHp).toBe(monster.maxHp);
            if (index === 1) {
              const share = monster.currentHp / monster.maxHp;
              expect(Math.abs(share - half / before.maxHp)).toBeLessThan(1 / monster.maxHp);
            }
            if (index === 2) expect(monster.currentHp).toBeGreaterThan(0);
            if (index === 3) expect(monster.currentHp).toBe(0);
          }
        }
      }
    }
    expect(withoutCold).toBeGreaterThan(0);
  });
});
