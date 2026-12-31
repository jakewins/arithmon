import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../game/event/engine";
import { CombatMachine } from "../game/combat/machine";
import { createInventory } from "../game/item/inventory";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS, type MonsterStatsSnapshot, type StatName } from "../game/model/traits";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { drainEvents } from "./_combatTestHelpers";
import { MemoryStorage } from "./_memoryStorage";

// All numbers are from the running upstream game: baseline/mechanic/training-points.

const STATS: StatName[] = ["armor", "dodge", "maxHp", "melee", "ranged", "speed"];
const POINTS = { armor: 10, dodge: 20, maxHp: 30, melee: 40, ranged: 50, speed: 60 };

const plain = (slug: string, level: number) => Monster.spawn(slug, level, PLAIN_TRAITS);
const statsOf = (monster: MonsterStatsSnapshot) => STATS.map((stat) => monster[stat]);

/** The first monster beats the foe, which has 1 health left and does nothing. */
function win(party: Monster[], foe: Monster) {
  const machine = new CombatMachine(party[0], foe, party, createInventory(), true, [foe]);
  machine.intro();
  foe.currentHp = 1;
  foe.techniques = [{ ...foe.techniques[0], effects: [] }];
  const events = machine.submitAction({ type: "fight", technique: "ram" });
  drainEvents(events);
  return events;
}

/** A Rockitten that knows Ram at each level. */
function hitter(level: number): Monster {
  const monster = plain("rockitten", level);
  monster.techniques = plain("rockitten", 5).techniques;
  return monster;
}

describe("training points", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("the winner gets one in each stat where the loser is better, and no health", () => {
    const winner = hitter(30);
    winner.currentHp -= 20;
    const bench = plain("nut", 2);
    win([winner, bench], plain("budaye", 30));
    expect(winner.training).toEqual({ armor: 1, ranged: 1, speed: 1 });
    expect([winner.currentHp, winner.maxHp]).toEqual([165, 185]);
    expect(bench.training).toEqual({});
  });

  it("they count before the experience of the same win", () => {
    const winner = hitter(20);
    winner.setTraining(Object.fromEntries(STATS.map((stat) => [stat, 4])));
    winner.totalXp = 21 ** 3 - 1;
    const events = win([winner], plain("budaye", 25));
    const { summary } = events.find((e) => e.levelUp)!.levelUp!;
    expect(statsOf(summary.oldStats)).toEqual([109, 216, 135, 216, 109, 190]);
    expect(statsOf(summary.newStats)).toEqual([113, 224, 140, 224, 113, 197]);
    expect(statsOf(winner)).toEqual([113, 224, 140, 224, 113, 197]);
  });

  it("the page of a new level counts what an item added", () => {
    const winner = hitter(20);
    winner.setRaised({ melee: 11 });
    winner.totalXp = 21 ** 3 - 1;
    const { summary } = win([winner], plain("budaye", 25)).find((e) => e.levelUp)!.levelUp!;
    expect(summary.newStats.melee).toBe(winner.melee);
  });

  it.each([
    [1, [0, 0, 0, 0, 1, 1]],
    [7, [0, 0, 0, 3, 7, 10]],
    [29, [0, 0, 2, 14, 28, 43]],
    [50, [0, 1, 3, 25, 50, 75]],
    [57, [0, 1, 3, 28, 56, 85]],
    [58, [0, 1, 4, 28, 57, 87]],
    [100, [1, 2, 7, 50, 100, 150]],
  ])("at level %i, 1, 2, 7, 50, 100 and 150 points are worth %j", (level, worth) => {
    const monster = plain("rockitten", level);
    const before = monster.maxHp;
    const added = [1, 2, 7, 50, 100, 150].map((maxHp) => {
      monster.setTraining({ maxHp });
      return monster.maxHp - before;
    });
    expect(added).toEqual(worth);
  });

  it("they add up with what an item added, and then come the tastes", () => {
    const monster = plain("rockitten", 50);
    monster.setTraining(POINTS);
    expect(statsOf(monster)).toEqual([233, 466, 300, 476, 253, 429]);
    monster.raiseStat("melee", 0.05);
    monster.traits = { ...PLAIN_TRAITS, warm: "salty", cold: "flakey" };
    monster.setTraining(POINTS);
    expect(statsOf(monster)).toEqual([233, 466, 300, 549, 228, 429]);
  });

  it("a stat gets no more than 150, and all together no more than 300", () => {
    const monster = plain("rockitten", 100);
    const better = plain("rockitten", 100);
    better.setRaised(Object.fromEntries(STATS.map((stat) => [stat, 900])));
    monster.setTraining({ melee: 150, speed: 148 });
    monster.trainAgainst(better);
    expect(monster.training).toEqual({ armor: 1, dodge: 1, melee: 150, speed: 148 });
    monster.trainAgainst(better);
    expect(monster.training).toEqual({ armor: 1, dodge: 1, melee: 150, speed: 148 });
    monster.setTraining({ melee: 150 });
    monster.trainAgainst(better);
    expect(monster.training.melee).toBe(150);
  });

  it("another kind starts without them, and keeps what an item added", () => {
    const monster = plain("rockitten", 24);
    monster.setTraining(POINTS);
    monster.setRaised({ melee: 11 });
    monster.evolveInto("rockat");
    expect(monster.training).toEqual({});
    expect(monster.raised).toEqual({ melee: 11 });
    const fresh = plain("rockat", 24);
    fresh.setRaised({ melee: 11 });
    expect(statsOf(monster)).toEqual(statsOf(fresh));
  });

  describe("in a save", () => {
    const here = { mapKey: "spyder_paper_town", tileX: 1, tileY: 1, facing: "down" };
    beforeEach(() => {
      vi.stubGlobal("localStorage", new MemoryStorage());
      resetGame();
    });

    function reload(
      change: (saved: { training?: unknown; raised?: unknown }) => void = () => {},
    ): Monster {
      saveGame(1, here);
      const data = JSON.parse(localStorage.getItem("arithmon_save")!);
      data.player.monsters.forEach(change);
      localStorage.setItem("arithmon_save", JSON.stringify(data));
      resetGame();
      loadGame(1);
      return session.player.monsters[0];
    }

    it("they are kept, with the health that they gave", () => {
      const monster = Monster.spawn("rockitten", 50);
      monster.setTraining(POINTS);
      monster.currentHp = monster.maxHp;
      session.player.monsters = [monster];
      const loaded = reload();
      expect(loaded.training).toEqual(POINTS);
      expect([...statsOf(loaded), loaded.currentHp]).toEqual([
        ...statsOf(monster),
        monster.currentHp,
      ]);
    });

    const each = (count: number) => Object.fromEntries(STATS.map((stat) => [stat, count]));
    it.each([
      ["200 in each", each(200), each(50)],
      ["100 in each", each(100), each(50)],
      ["5000 in one", { melee: 5000 }, { melee: 150 }],
      ["less than none", each(-5), {}],
      ["no numbers", { maxHp: "50", melee: null, speed: 1.5, luck: 9, dodge: 4 }, { dodge: 4 }],
      ["a text", "abc", {}],
      ["null", null, {}],
    ])("%s do not break or inflate a monster", (_name, training, expected) => {
      session.player.monsters = [Monster.spawn("rockitten", 50)];
      expect(reload((saved) => (saved.training = training)).training).toEqual(expected);
    });

    it("what an item added is mended in the same way", () => {
      session.player.monsters = [Monster.spawn("rockitten", 50)];
      const raised = { maxHp: -5000, melee: "50", speed: 1.5, dodge: 7 };
      const loaded = reload((saved) => (saved.raised = raised));
      expect(loaded.raised).toEqual({ dodge: 7 });
      expect(loaded.currentHp).toBeGreaterThan(0);
    });

    it("a save from before them loses no stat and no health", () => {
      const monster = Monster.spawn("rockitten", 50);
      session.player.monsters = [monster];
      const loaded = reload((saved) => delete saved.training);
      expect(loaded.training).toEqual({});
      expect([...statsOf(loaded), loaded.currentHp]).toEqual([...statsOf(monster), monster.maxHp]);
    });
  });
});
