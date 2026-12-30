import { describe, it, expect } from "vitest";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS } from "../game/model/traits";
import { xpForLevel } from "../game/combat/formula";
import { MONSTERS, evolutionAtLevel } from "../game/data/monsters";
import { TECHNIQUES } from "../game/data/techniques";

describe("Monster.spawn", () => {
  it("creates a rockitten at level 5 with correct stats", () => {
    // rockitten uses the upstream "hunter" shape:
    //   hp=5, melee=8, ranged=4, armor=4, dodge=8, speed=7
    // stat = base * (level + 7) = base * 12
    const m = Monster.spawn("rockitten", 5, PLAIN_TRAITS);
    expect(m.slug).toBe("rockitten");
    expect(m.name).toBe("Rockitten");
    expect(m.level).toBe(5);
    expect(m.maxHp).toBe(5 * 12); // 60
    expect(m.melee).toBe(8 * 12); // 96
    expect(m.ranged).toBe(4 * 12); // 48
    expect(m.armor).toBe(4 * 12); // 48
    expect(m.dodge).toBe(8 * 12); // 96
    expect(m.speed).toBe(7 * 12); // 84
    expect(m.currentHp).toBe(m.maxHp);
  });

  it("includes techniques learned at or below the monster's level", () => {
    const m = Monster.spawn("rockitten", 1);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder"]);
  });

  it("includes additional techniques unlocked by level 5", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder", "mudslide"]);
  });

  // From baseline/monster/{rockitten,budaye,squabbit}.
  it.each([
    ["rockitten", 13, ["boulder", "mudslide", "assault", "thunderball"]],
    ["rockitten", 34, ["thunderball", "glower", "iceClaw", "surge"]],
    ["budaye", 30, ["mobbing", "stabilo", "overgrowth", "allIn"]],
    ["squabbit", 8, ["thunderball", "shadowBoxing", "quicksand", "fledgling"]],
    ["squabbit", 40, ["stampede", "electricalStorm", "snowstorm", "energyBeam"]],
  ])("gives %s at level %i its last four techniques", (slug, level, techniques) => {
    expect(Monster.spawn(slug, level).techniques.map((t) => t.slug)).toEqual(techniques);
  });

  it("spawns each monster at any level, also if we lack a technique of it", () => {
    for (const slug of Object.keys(MONSTERS)) {
      for (const level of [1, 25, 100]) {
        const known = Monster.spawn(slug, level).techniques.length;
        expect(known, `${slug} at ${level}`).toBeGreaterThan(0);
        expect(known).toBeLessThanOrEqual(4);
      }
      Monster.spawn(slug, 1).addXp(xpForLevel(60));
    }
  });

  it("lacks only the techniques that STORY-0267 will add", () => {
    const lacking = Object.values(MONSTERS).flatMap((def) =>
      def.moveset
        .filter((m) => !TECHNIQUES[m.slug])
        .map((m) => `${def.slug} ${m.slug}@${m.learnedAt}`),
    );
    expect(lacking.sort()).toEqual([
      "caper lockHorns@7",
      "caper snowball@1",
      "crankus lockHorns@7",
      "crankus snowball@1",
      "toufigel snowball@4",
      "tourbidi ring@25",
    ]);
  });

  it("starts with full HP", () => {
    const m = Monster.spawn("rockitten", 3);
    expect(m.currentHp).toBe(m.maxHp);
  });

  it("throws for unknown monster slug", () => {
    expect(() => Monster.spawn("unknown", 1)).toThrow("Unknown monster");
  });
});

describe("Monster.addXp", () => {
  it("returns null summary when no level is gained", () => {
    const m = Monster.spawn("rockitten", 5);
    const result = m.addXp(1);
    expect(result.levelUps).toEqual([]);
    expect(result.summary).toBeNull();
    expect(m.level).toBe(5);
  });

  it("returns single-level summary covering one boundary", () => {
    const m = Monster.spawn("rockitten", 5);
    const oldHp = m.maxHp;
    // Award just enough XP to tip from L5 to L6 (no further).
    const result = m.addXp(xpForLevel(6) - m.totalXp);
    expect(result.levelUps).toHaveLength(1);
    expect(result.summary).not.toBeNull();
    expect(result.summary!.startLevel).toBe(5);
    expect(result.summary!.endLevel).toBe(6);
    expect(result.summary!.oldStats.maxHp).toBe(oldHp);
    expect(result.summary!.newStats.maxHp).toBe(m.maxHp);
    expect(result.summary!.newStats.maxHp).toBeGreaterThan(result.summary!.oldStats.maxHp);
  });

  it("collapses multi-level jump into ONE summary (upstream parity)", () => {
    // Upstream `consume_levelup_summary` returns a single (start, end, diff)
    // tuple per XP grant even when N>1 levels are crossed (see
    // upstream/tuxemon/monster/monster.py:603-649). Mirror that here so the
    // popup shows one combined card, not N stacked cards.
    const m = Monster.spawn("rockitten", 5);
    const oldStats = {
      maxHp: m.maxHp,
      melee: m.melee,
      ranged: m.ranged,
      armor: m.armor,
      dodge: m.dodge,
      speed: m.speed,
    };
    // Tip straight past L6 to L7 in one grant.
    const result = m.addXp(xpForLevel(7) - m.totalXp);
    expect(result.levelUps).toHaveLength(2);
    expect(result.summary).not.toBeNull();
    expect(result.summary!.startLevel).toBe(5);
    expect(result.summary!.endLevel).toBe(7);
    // Summary oldStats must match the pre-grant snapshot, not the
    // intermediate L6 stats.
    expect(result.summary!.oldStats).toEqual(oldStats);
    expect(result.summary!.newStats.maxHp).toBe(m.maxHp);
  });
});

describe("evolutionAtLevel", () => {
  it.each([
    ["rockitten", 23, undefined],
    ["rockitten", 24, "rockat"],
    ["squabbit", 18, "rabbitosaur"],
    ["budaye", 60, undefined], // needs an item
  ])("%s at level %i becomes %s", (slug, level, species) => {
    expect(evolutionAtLevel(MONSTERS[slug], level)).toBe(species);
  });

  it("leads only to monsters that we have", () => {
    const targets = Object.values(MONSTERS).flatMap((def) => def.evolutions.map((e) => e.species));
    expect(targets.filter((slug) => !MONSTERS[slug])).toEqual([]);
  });
});
