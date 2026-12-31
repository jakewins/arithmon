import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS } from "../game/model/traits";
import { xpForLevel } from "../game/combat/formula";
import { CombatMachine, type PlayerAction } from "../game/combat/machine";
import { createInventory, addItem } from "../game/item/inventory";
import { drainEvents } from "./_combatTestHelpers";

describe("xpForLevel", () => {
  it("returns 0 for level 0", () => {
    expect(xpForLevel(0)).toBe(0);
  });

  it("returns 1 for level 1", () => {
    expect(xpForLevel(1)).toBe(1);
  });

  it("returns level cubed", () => {
    expect(xpForLevel(5)).toBe(125);
    expect(xpForLevel(10)).toBe(1000);
  });
});

describe("Monster XP system", () => {
  it("spawns with totalXp equal to xpForLevel(level)", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(m.totalXp).toBe(xpForLevel(5));
    expect(m.totalXp).toBe(125);
  });

  it("xpProgress starts at 0 for a freshly spawned monster", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(m.xpProgress).toBe(0);
  });

  it("xpProgress increases as XP is added", () => {
    const m = Monster.spawn("rockitten", 5);
    const range = xpForLevel(6) - xpForLevel(5); // 216 - 125 = 91
    m.addXp(Math.floor(range / 2));
    expect(m.xpProgress).toBeGreaterThan(0.4);
    expect(m.xpProgress).toBeLessThan(0.6);
  });

  it("levels up when XP crosses the threshold", () => {
    const m = Monster.spawn("rockitten", 5);
    const xpNeeded = xpForLevel(6) - xpForLevel(5); // 91
    const { levelUps } = m.addXp(xpNeeded);
    expect(m.level).toBe(6);
    expect(levelUps).toHaveLength(1);
    expect(levelUps[0].newLevel).toBe(6);
  });

  it("recalculates stats on level-up", () => {
    // rockitten = hunter shape, base hp = 5
    const m = Monster.spawn("rockitten", 5, PLAIN_TRAITS);
    const oldMaxHp = m.maxHp; // 5 * 12 = 60
    const xpNeeded = xpForLevel(6) - xpForLevel(5);
    m.addXp(xpNeeded);
    // New maxHp = 5 * (6 + 7) = 65
    expect(m.maxHp).toBe(5 * 13);
    expect(m.maxHp).toBeGreaterThan(oldMaxHp);
  });

  // baseline/mechanic/experience B9 and B11.
  it("gives no health with a level, and loses what is over", () => {
    const m = Monster.spawn("rockitten", 5, PLAIN_TRAITS);
    m.currentHp = 40;
    m.addXp(1200);
    expect(m).toMatchObject({ level: 10, totalXp: 1000, currentHp: 40, maxHp: 85 });
  });

  it("stops at level 100", () => {
    const m = Monster.spawn("rockitten", 99);
    m.addXp(10_000_000);
    expect(m.level).toBe(100);
    m.addXp(10_000_000);
    expect(m.totalXp).toBe(xpForLevel(100));
  });

  it("learns new moves at the appropriate level", () => {
    // Rockitten learns assault at level 7
    const m = Monster.spawn("rockitten", 6);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder", "mudslide"]);
    const xpNeeded = xpForLevel(7) - xpForLevel(6);
    const { levelUps } = m.addXp(xpNeeded);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder", "mudslide", "assault"]);
    expect(levelUps[0].newMoves).toHaveLength(1);
    expect(levelUps[0].newMoves[0].slug).toBe("assault");
  });

  it("handles multiple level-ups at once", () => {
    const m = Monster.spawn("rockitten", 1);
    const xpNeeded = xpForLevel(5) - xpForLevel(1); // 125 - 1 = 124
    const { levelUps } = m.addXp(xpNeeded);
    expect(m.level).toBe(5);
    expect(levelUps).toHaveLength(4); // levels 2, 3, 4, 5
  });

  it("learns mudslide at level 4 during multi-level jump", () => {
    const m = Monster.spawn("rockitten", 1);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder"]);
    const xpNeeded = xpForLevel(5) - xpForLevel(1);
    m.addXp(xpNeeded);
    expect(m.techniques.map((t) => t.slug)).toEqual(["ram", "boulder", "mudslide"]);
  });

  it("xpToNextLevel returns xp for next level", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(m.xpToNextLevel).toBe(xpForLevel(6));
  });
});

describe("rewards of a battle", () => {
  // Each attack hits, equal speeds let the player act first, and the foe picks its first technique.
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function battle(party: Monster[], enemyParty: Monster[], trainer?: string): CombatMachine {
    for (const enemy of enemyParty) {
      enemy.speed = 10_000; // It acts last.
      enemy.expModifier = trainer ? 5 : 3;
      enemy.moneyModifier = trainer ? 10 : 0;
    }
    const [player] = party;
    const inventory = createInventory();
    addItem(inventory, "tuxeball", 1);
    const machine = new CombatMachine(
      player,
      enemyParty[0],
      party,
      inventory,
      !trainer,
      enemyParty,
      trainer,
    );
    machine.playerName = "Red";
    machine.intro();
    return machine;
  }

  function act(machine: CombatMachine, action: PlayerAction): string[] {
    const events = machine.submitAction(action);
    drainEvents(events);
    return events.map((e) => e.message);
  }

  const ram: PlayerAction = { type: "fight", technique: "ram" };

  it("a wild monster pays experience and no money", () => {
    const player = Monster.spawn("rockitten", 5);
    const foe = Monster.spawn("pairagrin", 4);
    const machine = battle([player], [foe]);
    foe.currentHp = 1;

    expect(act(machine, ram).slice(-3)).toEqual(["Pairagrin fainted!", "Rockitten gains 48xp", ""]);
    expect(player.totalXp).toBe(125 + 48);
    expect(machine.prize).toBe(0);
    expect(machine.endText()).toBe("Red has won!");
  });

  it("two attackers share the experience, and the trainer pays for each", () => {
    const party = ["rockitten", "budaye", "rockat"].map((slug) => Monster.spawn(slug, 10));
    const foe = Monster.spawn("cardiling", 7);
    foe.maxHp = foe.currentHp = 5000;
    const machine = battle(party, [foe], "Graf");
    act(machine, ram);
    act(machine, { type: "swap", partyIndex: 1 });
    foe.currentHp = 1;

    const texts = act(machine, { type: "fight", technique: "stick" });

    expect(texts).toContain("Rockitten gains 122xp\nBudaye gains 122xp");
    expect(party.map((m) => m.totalXp)).toEqual([1122, 1122, 1000]);
    // Each where the foe is better than itself.
    expect(party.map((m) => m.training)).toEqual([
      { armor: 1, maxHp: 1, speed: 1 },
      { maxHp: 1, melee: 1, speed: 1 },
      {},
    ]);
    expect(machine.endText()).toBe("Red has won and received $ 140!\nGraf has been defeated!");
  });

  it("an attacker that has fainted gets nothing, and the other one gets all", () => {
    const party = ["rockitten", "budaye"].map((slug) => Monster.spawn(slug, 10));
    const foe = Monster.spawn("cardiling", 7);
    foe.maxHp = foe.currentHp = 5000;
    const machine = battle(party, [foe], "Graf");
    party[0].currentHp = 1;
    act(machine, ram);
    expect(machine.state).toBe("FORCE_SWAP");
    drainEvents(machine.submitForceSwap(1));
    foe.currentHp = 1;

    act(machine, { type: "fight", technique: "stick" });

    expect(party.map((m) => m.totalXp)).toEqual([1000, 1245]);
    expect(party.map((m) => m.training)).toEqual([{}, { maxHp: 1, melee: 1, speed: 1 }]);
    expect(machine.prize).toBe(70);
  });

  it("money of all monsters adds up, and a new technique is a second line", () => {
    const player = Monster.spawn("rockitten", 6);
    const foes = [Monster.spawn("cardiling", 7), Monster.spawn("cataspike", 5)];
    const machine = battle([player], foes, "Graf");
    foes.forEach((foe) => (foe.currentHp = 1));

    const texts = act(machine, ram);
    expect(texts).toContain("Rockitten gains 245xp\nRockitten learned technique Assault!");
    expect(texts[texts.length - 1]).toBe("Graf sent out Cataspike!");
    act(machine, ram);

    expect(machine.endText()).toBe("Red has won and received $ 120!\nGraf has been defeated!");
  });

  it("each monster that gains a level brings one summary", () => {
    const player = Monster.spawn("rockitten", 5);
    const foe = Monster.spawn("rockat", 20);
    const machine = battle([player], [foe]);
    foe.currentHp = 1;

    const events = machine.submitAction(ram);

    expect(player.level).toBe(5);
    const summaries = events.flatMap((e) => (e.levelUp ? [e.levelUp.summary] : []));
    expect(summaries).toMatchObject([{ startLevel: 5, endLevel: 10 }]);
  });

  it("a caught monster gives no experience", () => {
    const player = Monster.spawn("rockitten", 5);
    const machine = battle([player], [Monster.spawn("pairagrin", 3)]);
    vi.spyOn(Math, "random").mockReturnValue(0);

    act(machine, { type: "capture", itemSlug: "tuxeball" });

    expect(player.training).toEqual({});
    expect(machine.caught).toBe(true);
    expect(player.totalXp).toBe(125);
    expect(machine.endText()).toBeNull();
  });

  it("a monster's own factor multiplies what it gains, but not the text", () => {
    const player = Monster.spawn("cataspike", 3);
    player.expModifier = 3;
    const foe = Monster.spawn("rockat", 3);
    const machine = battle([player], [foe]);
    foe.expModifier = 1;
    foe.currentHp = 1;

    const texts = act(machine, { type: "fight", technique: player.techniques[0].slug });

    expect(texts).toContain("Cataspike gains 9xp");
    expect(player.totalXp).toBe(27 + 27);
  });
});
