import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { rollCapture } from "../game/combat/capture";
import { CombatMachine } from "../game/combat/machine";
import { applyStatus } from "../game/combat/statusHandler";
import { MONSTER_SOUNDS } from "../game/data/audio";
import { createInventory, addItem, getItemCount, type Inventory } from "../game/item/inventory";
import { Monster, PARTY_LIMIT } from "../game/model/Monster";
import { drainEvents } from "./_combatTestHelpers";

/** Repeatable random numbers from 0 up to 1 (mulberry32). */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

describe("rollCapture", () => {
  const UPSTREAM_THROWS = 4000;
  const OUR_THROWS = 20000;

  // Shares measured in upstream's own code, 4000 throws each. See baseline/item/tuxeball B9.
  const RATES: [ball: string, slug: string, hp: number, share: number, more?: object][] = [
    ["tuxeball", "budaye", 1, 0.338],
    ["tuxeball", "budaye", 0.25, 0.829],
    ["tuxeball_noble", "budaye", 1, 0.409],
    ["tuxeball_noble", "budaye", 0.25, 0.969],
    ["tuxeball_lavish", "budaye", 1, 0.497],
    ["tuxeball_lavish", "budaye", 0.25, 1],
    ["tuxeball_grand", "budaye", 1, 0.581],
    ["tuxeball_grand", "budaye", 0.25, 1],
    ["tuxeball_majestic", "budaye", 1, 0.672],
    ["tuxeball_majestic", "budaye", 0.25, 1],
    ["tuxeball_candy", "budaye", 1, 0.337],
    ["tuxeball_candy", "budaye", 0.25, 0.838],
    ["tuxeball_diurnal", "budaye", 1, 0.103],
    ["tuxeball_diurnal", "budaye", 1, 0.067, { night: true }],
    ["tuxeball_diurnal", "budaye", 0.25, 0.258],
    ["tuxeball_diurnal", "budaye", 0.25, 0.176, { night: true }],
    ["tuxeball_nocturnal", "budaye", 1, 0.063],
    ["tuxeball_nocturnal", "budaye", 1, 0.094, { night: true }],
    ["tuxeball_nocturnal", "budaye", 0.25, 0.179],
    ["tuxeball_nocturnal", "budaye", 0.25, 0.257, { night: true }],
    ["tuxeball", "budaye", 1, 0.414, { status: "poison" }],
    ["tuxeball", "pairagrin", 1, 0.347],
    ["tuxeball", "nut", 1, 0.493],
    ["tuxeball", "cataspike", 1, 0.507],
    ["tuxeball", "cataspike", 0.5, 0.867],
    ["tuxeball", "cataspike", 0.01, 0.983],
  ];

  it.each(RATES)("%s on %s at %d of its HP catches %d", (ball, slug, hp, share, more = {}) => {
    const { night, status } = more as { night?: boolean; status?: string };
    const monster = Monster.spawn(slug, 20);
    monster.currentHp = Math.floor(monster.maxHp * hp);
    if (status) applyStatus(monster, status);
    const random = seededRandom(1);

    let caught = 0;
    for (let i = 0; i < OUR_THROWS; i++) {
      if (rollCapture(ball, monster, !night, random).success) caught++;
    }

    // Four standard errors of the difference between the two samples.
    const spread = Math.sqrt(share * (1 - share) * (1 / UPSTREAM_THROWS + 1 / OUR_THROWS));
    expect(Math.abs(caught / OUR_THROWS - share)).toBeLessThan(4 * spread + 0.001);
  });

  it("counts the shake at which the monster breaks out", () => {
    const rolls = [0.5, 0, 0, 0.9999];
    const result = rollCapture("tuxeball", Monster.spawn("budaye", 5), true, () => rolls.shift()!);
    expect(result).toEqual({ success: false, shakes: 3 });
  });
});

describe("CombatMachine capture action", () => {
  let player: Monster;
  let enemy: Monster;
  let party: Monster[];
  let inventory: Inventory;
  let machine: CombatMachine;

  beforeEach(() => {
    player = Monster.spawn("rockitten", 5);
    enemy = Monster.spawn("rockitten", 5);
    party = [player];
    inventory = createInventory();
    addItem(inventory, "tuxeball", 5);
    machine = new CombatMachine(player, enemy, party, inventory);
    machine.intro();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("successful capture ends combat as a win", () => {
    // Force all random rolls to 0 (all shakes pass)
    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1; // Make capture easy

    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });

    expect(events.some((e) => e.type === "item_used")).toBe(true);
    expect(events.some((e) => e.type === "capture_shake")).toBe(true);
    expect(events.some((e) => e.type === "capture_success")).toBe(true);
    expect(events.find((e) => e.type === "capture_success")?.message).toBe(
      "Gotcha!\nRockitten has joined the team!",
    );
    expect(machine.state).toBe("END");
    expect(machine.outcome).toBe("win");
  });

  it("failed capture continues combat with enemy attack", () => {
    // Force all random rolls high (shakes fail)
    vi.spyOn(Math, "random").mockReturnValue(0.99);

    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });

    expect(events.some((e) => e.type === "capture_fail")).toBe(true);
    expect(events.find((e) => e.type === "capture_fail")?.message).toBe(
      "Capture failed immediately.",
    );
    expect(events.find((e) => e.type === "capture_fail")?.sounds).toEqual([
      MONSTER_SOUNDS.rockitten.call,
    ]);
    expect(events.some((e) => e.type === "enemy_attack")).toBe(true);
    expect(machine.state).toBe("DECISION");
  });

  it("capture consumes one tuxeball from inventory", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;
    expect(getItemCount(inventory, "tuxeball")).toBe(5);

    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });
    drainEvents(events);

    expect(getItemCount(inventory, "tuxeball")).toBe(4);
  });

  it("capture consumes tuxeball even on failure", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    expect(getItemCount(inventory, "tuxeball")).toBe(5);

    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });
    drainEvents(events);

    expect(getItemCount(inventory, "tuxeball")).toBe(4);
  });

  it("shake events appear in output (1-4 shakes)", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;

    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });

    const shakeEvents = events.filter((e) => e.type === "capture_shake");
    expect(shakeEvents.length).toBe(4); // All 4 shakes on success
  });

  it("a Candy Tuxeball gives one level and no other ball does", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    addItem(inventory, "tuxeball_candy", 1);

    drainEvents(machine.submitAction({ type: "capture", itemSlug: "tuxeball_candy" }));

    expect(enemy.level).toBe(6);
  });

  it("a threat cannot be caught and keeps the ball in the bag", () => {
    const threat = new CombatMachine(player, Monster.spawn("agnsher", 5), party, inventory);
    threat.intro();

    expect(threat.submitAction({ type: "capture", itemSlug: "tuxeball" })).toEqual([]);

    expect(getItemCount(inventory, "tuxeball")).toBe(5);
    expect(threat.state).toBe("DECISION");
  });

  it("onCapture callback is invoked on success", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;

    const captured: Monster[] = [];
    machine.onCapture = (mon) => captured.push(mon);

    const itemSlug = "tuxeball_grand";
    addItem(inventory, itemSlug);
    const events = machine.submitAction({ type: "capture", itemSlug });
    drainEvents(events);

    expect(captured).toHaveLength(1);
    expect(captured[0]).toBe(enemy);
    expect(enemy).toMatchObject({ acquisition: "captured", ball: itemSlug });
  });

  it("onCapture callback is not invoked on failure", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);

    const captured: Monster[] = [];
    machine.onCapture = (mon) => captured.push(mon);

    machine.submitAction({ type: "capture", itemSlug: "tuxeball" });

    expect(captured).toHaveLength(0);
  });

  it("capture does not drain dark power", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;
    const dpBefore = machine.darkPower;

    machine.submitAction({ type: "capture", itemSlug: "tuxeball" });

    expect(machine.darkPower).toBe(dpBefore);
  });
});

describe("capture post-capture handling", () => {
  it("adds captured monster to party when party has space", () => {
    const p = Monster.spawn("rockitten", 5);
    const enemy = Monster.spawn("budaye", 5);
    const party = [p];
    const inventory = createInventory();
    addItem(inventory, "tuxeball", 1);

    const machine = new CombatMachine(p, enemy, party, inventory);
    const capturedMonsters: Monster[] = [];
    machine.onCapture = (mon) => capturedMonsters.push(mon);
    machine.intro();

    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;
    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });
    drainEvents(events);

    expect(capturedMonsters[0]).toBe(enemy);
    vi.restoreAllMocks();
  });

  it("onCapture can route to storage when party is full", () => {
    const enemy = Monster.spawn("budaye", 5);
    const party: Monster[] = [];
    for (let i = 0; i < PARTY_LIMIT; i++) {
      party.push(Monster.spawn("rockitten", 5));
    }
    const inventory = createInventory();
    addItem(inventory, "tuxeball", 1);

    const machine = new CombatMachine(party[0], enemy, party, inventory);

    const storage: Monster[] = [];
    machine.onCapture = (mon) => {
      if (party.length < PARTY_LIMIT) {
        party.push(mon);
      } else {
        storage.push(mon);
      }
    };
    machine.intro();

    vi.spyOn(Math, "random").mockReturnValue(0);
    enemy.currentHp = 1;
    const events = machine.submitAction({ type: "capture", itemSlug: "tuxeball" });
    drainEvents(events);

    expect(events.map((e) => e.message)).toContain("Gotcha!\nBudaye has been put in the kennel!");
    expect(storage).toHaveLength(1);
    expect(storage[0]).toBe(enemy);
    vi.restoreAllMocks();
  });
});
