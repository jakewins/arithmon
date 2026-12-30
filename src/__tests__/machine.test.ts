import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { applyStatus } from "../game/combat/statusHandler";
import { CombatMachine } from "../game/combat/machine";
import { Monster } from "../game/model/Monster";
import { drainEvents } from "./_combatTestHelpers";

describe("CombatMachine", () => {
  let player: Monster;
  let enemy: Monster;
  let machine: CombatMachine;

  beforeEach(() => {
    // All attacks hit, and both monsters have the same stats.
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    player = Monster.spawn("rockitten", 5);
    enemy = Monster.spawn("rockitten", 5);
    machine = new CombatMachine(player, enemy);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("starts in INTRO state", () => {
    expect(machine.state).toBe("INTRO");
  });

  it("intro transitions to DECISION and emits intro event", () => {
    const events = machine.intro();
    expect(machine.state).toBe("DECISION");
    expect(events.filter((e) => e.message !== "")).toHaveLength(1);
    expect(events[0].type).toBe("intro");
    expect(events[0].message).toContain("Rockitten");
  });

  it("fight deals damage to both sides and returns to DECISION", () => {
    machine.intro();
    const technique = player.techniques[0];
    const events = machine.submitAction({ type: "fight", technique: technique.slug });

    expect(events.some((e) => e.type === "player_attack")).toBe(true);
    expect(events.some((e) => e.type === "enemy_attack")).toBe(true);
    // STORY-0233: mutations are deferred. Drain the queue to land them on
    // the live model the way CombatScene would over the course of the turn.
    drainEvents(events);
    expect(enemy.currentHp).toBeLessThan(enemy.maxHp);
    expect(player.currentHp).toBeLessThan(player.maxHp);
    expect(machine.state).toBe("DECISION");
  });

  it("combat ends with win when enemy HP reaches 0", () => {
    machine.intro();
    const technique = player.techniques[0];

    while (machine.state === "DECISION") {
      const events = machine.submitAction({ type: "fight", technique: technique.slug });
      drainEvents(events);
    }

    expect(machine.state).toBe("END");
    expect(machine.outcome).not.toBeNull();
  });

  // baseline/battle/battle-flow B1.
  it.each([
    ["the player", 50, 200, ["player_attack", "enemy_attack"]],
    ["the foe", 200, 50, ["enemy_attack", "player_attack"]],
  ])("the slower one acts first: %s", (_name, playerSpeed, enemySpeed, order) => {
    machine.intro();
    player.speed = playerSpeed;
    enemy.speed = enemySpeed;
    const types = machine.submitAction({ type: "fight", technique: "ram" }).map((e) => e.type);
    expect(types.filter((t) => t.endsWith("_attack"))).toEqual(order);
  });

  it("a monster that faints first does not attack and spends no Dark Power", () => {
    machine.intro();
    enemy.speed = 1;
    player.currentHp = 1;
    const events = machine.submitAction({ type: "fight", technique: "ram" });
    drainEvents(events);
    expect(events.map((e) => e.type)).toEqual(["enemy_attack", "faint"]);
    expect(machine.darkPower).toBe(5);
    expect(machine.endText()).toBe("Rockitten has won!");
  });

  // baseline/battle/battle-flow B7: boulder has recharge 2.
  it("the foe picks by chance, but only among techniques that are ready", () => {
    vi.spyOn(Math, "random").mockRestore();
    enemy.techniques = enemy.techniques.filter((t) => t.slug !== "mudslide");
    machine.intro();
    const used: string[] = [];
    for (let i = 0; i < 100; i++) {
      player.currentHp = player.maxHp;
      const events = machine.submitAction({ type: "swap", partyIndex: 1 });
      expect(events).toEqual([]); // No one to swap to, so this is no turn.
      machine.darkPower = 5;
      enemy.currentHp = enemy.maxHp = 100_000;
      const turn = machine.submitAction({ type: "fight", technique: "gnaw" });
      used.push(turn.find((e) => e.type === "enemy_attack")!.message.split("\n")[0]);
    }
    expect(new Set(used)).toEqual(new Set(["Rockitten used Ram!", "Rockitten used Boulder!"]));
    expect(used.some((u, i) => u.includes("Boulder") && u === used[i + 1])).toBe(false);
  });

  it("the foe uses Struggle when nothing is ready", () => {
    enemy.techniques = enemy.techniques.filter((t) => t.slug === "mudslide");
    machine.intro();
    const foeText = () =>
      machine
        .submitAction({ type: "fight", technique: "gnaw" })
        .find((e) => e.type === "enemy_attack")!.message;
    expect([foeText(), foeText()]).toEqual([
      "Rockitten used Mudslide!",
      "Rockitten used Struggle!",
    ]);
  });

  it("it is a draw when both last monsters fall together", () => {
    machine.intro();
    for (const m of [player, enemy]) {
      m.currentHp = 1;
      applyStatus(m, "poison");
    }
    vi.spyOn(Math, "random").mockReturnValue(0.99); // Both attacks miss.
    drainEvents(machine.submitAction({ type: "fight", technique: "ram" }));
    expect(machine.outcome).toBe("draw");
    expect(machine.endText()).toBe("All parties have fainted!");
  });

  it("flee succeeds when roll passes", () => {
    machine.intro();
    const events = machine.submitAction({ type: "run" });
    expect(events.map((e) => e.message)).toEqual(["Rockitten used Run!\nYou ran away!"]);
    expect(machine.state).toBe("END");
    expect(machine.outcome).toBe("fled");
  });

  it("flee fails when roll does not pass", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    machine.intro();
    const events = machine.submitAction({ type: "run" });
    expect(events[0].message).toBe("Rockitten used Run!\nYour run attempt failed this time.");
    expect(machine.runAttempts).toBe(1);
    expect(events.some((e) => e.type === "enemy_attack")).toBe(true);
    expect(machine.state).toBe("DECISION");
  });

  it("ignores actions when not in DECISION state", () => {
    const events = machine.submitAction({ type: "fight", technique: "gnaw" });
    expect(events).toHaveLength(0);
  });

  it("uses the specified technique for the attack", () => {
    machine.intro();
    const events = machine.submitAction({ type: "fight", technique: "ram" });
    const attackEvent = events.find((e) => e.type === "player_attack");
    expect(attackEvent?.message).toContain("Ram");
  });

  it("drains DP based on technique cost", () => {
    machine.intro();
    expect(machine.darkPower).toBe(5);
    // Gnaw costs 1 DP
    const events = machine.submitAction({ type: "fight", technique: "gnaw" });
    drainEvents(events);
    expect(machine.darkPower).toBe(4);
  });

  // STORY-0233: turn resolution defers visible-state mutations. Pin the
  // contract so refactors don't accidentally re-introduce eager mutation.
  describe("deferred mutation contract", () => {
    beforeEach(() => machine.intro());

    it("submitAction does NOT mutate enemy HP until events drain", () => {
      const enemyHpBefore = enemy.currentHp;
      const events = machine.submitAction({ type: "fight", technique: "gnaw" });
      expect(enemy.currentHp).toBe(enemyHpBefore);

      // Drain events up to (but not including) the damage event.
      const damageIdx = events.findIndex((e) => e.type === "player_attack");
      expect(damageIdx).toBeGreaterThan(0);
      for (let i = 0; i < damageIdx; i++) events[i].apply?.();
      expect(enemy.currentHp).toBe(enemyHpBefore);

      // Apply just the damage event.
      events[damageIdx].apply?.();
      expect(enemy.currentHp).toBeLessThan(enemyHpBefore);
    });

    it("submitAction does NOT drain DP until the dp_drain event applies", () => {
      const dpBefore = machine.darkPower;
      const events = machine.submitAction({ type: "fight", technique: "gnaw" });
      expect(machine.darkPower).toBe(dpBefore);

      const dpIdx = events.findIndex((e) => e.type === "dp_drain");
      expect(dpIdx).toBeGreaterThanOrEqual(0);
      events[dpIdx].apply?.();
      expect(machine.darkPower).toBe(dpBefore - 1);
    });

    it("credits XP only when the narrator reveals it", () => {
      // Set enemy to 1 HP so any hit ends the battle and triggers XP.
      enemy.currentHp = 1;
      const xpBefore = player.totalXp;
      const events = machine.submitAction({ type: "fight", technique: "gnaw" });
      expect(player.totalXp).toBe(xpBefore);

      const xpIdx = events.findIndex((e) => e.type === "level_up");
      expect(xpIdx).toBeGreaterThanOrEqual(0);
      for (let i = 0; i <= xpIdx; i++) events[i].apply?.();
      expect(player.totalXp).toBeGreaterThan(xpBefore);
    });
  });

  it("canAfford returns false when DP is insufficient", () => {
    machine.intro();
    const ram = player.techniques.find((t) => t.slug === "ram")!;
    // ram costs 2 DP
    machine.darkPower = 1;
    expect(machine.canAfford(ram)).toBe(false);
    machine.darkPower = 2;
    expect(machine.canAfford(ram)).toBe(true);
  });

  it("canFight is true when any technique is affordable", () => {
    machine.intro();
    // rockitten's cheapest L5 moves (ram, boulder) cost 2 DP each
    machine.darkPower = 2;
    expect(machine.canFight()).toBe(true);
    machine.darkPower = 1;
    expect(machine.canFight()).toBe(false);
  });

  it("player at level 5 has the rockitten L1-L4 moveset", () => {
    expect(player.techniques.map((t) => t.slug)).toEqual(["ram", "boulder", "mudslide"]);
  });

  it("constructor accepts an initialDarkPower override", () => {
    // STORY-0231: CombatScene seeds the machine from session.player.darkPower
    // so DP carries between battles. Default must stay at MAX_DARK_POWER.
    const seeded = new CombatMachine(
      player,
      enemy,
      undefined,
      undefined,
      true,
      undefined,
      undefined,
      2,
    );
    expect(seeded.darkPower).toBe(2);
    const defaulted = new CombatMachine(player, enemy);
    expect(defaulted.darkPower).toBe(5);
  });
});
