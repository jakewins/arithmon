import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CombatMachine } from "../game/combat/machine";
import { Monster } from "../game/model/Monster";
import { drainEvents } from "./_combatTestHelpers";

describe("Monster swapping", () => {
  let party: Monster[];
  let enemy: Monster;
  let machine: CombatMachine;

  beforeEach(() => {
    party = [
      Monster.spawn("rockitten", 5),
      Monster.spawn("budaye", 5),
      Monster.spawn("ignibus", 5),
    ];
    enemy = Monster.spawn("rockitten", 5);
    machine = new CombatMachine(party[0], enemy, party);
    // Make all attacks hit
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    machine.intro();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("voluntary swap changes the active monster", () => {
    const events = machine.submitAction({ type: "swap", partyIndex: 1 });
    expect(events.some((e) => e.type === "swap_in")).toBe(true);
    // STORY-0233: the `this.player = target` flip lives in swap_in.apply.
    drainEvents(events);
    expect(machine.player).toBe(party[1]);
  });

  it("voluntary swap costs the player's turn — enemy still attacks", () => {
    const events = machine.submitAction({ type: "swap", partyIndex: 1 });
    expect(events.some((e) => e.type === "enemy_attack")).toBe(true);
    expect(machine.state).toBe("DECISION");
  });

  it("cannot swap to the currently active monster", () => {
    expect(machine.canSwapTo(0)).toBe(false);
    const events = machine.submitAction({ type: "swap", partyIndex: 0 });
    expect(events).toHaveLength(0);
    expect(machine.player).toBe(party[0]);
  });

  it("cannot swap to a fainted monster", () => {
    party[1].currentHp = 0;
    expect(machine.canSwapTo(1)).toBe(false);
    const events = machine.submitAction({ type: "swap", partyIndex: 1 });
    expect(events).toHaveLength(0);
    expect(machine.player).toBe(party[0]);
  });

  it("canSwapTo returns true for a healthy non-active monster", () => {
    expect(machine.canSwapTo(1)).toBe(true);
    expect(machine.canSwapTo(2)).toBe(true);
  });

  it("hasSwapTargets returns true when there are non-fainted alternatives", () => {
    expect(machine.hasSwapTargets()).toBe(true);
  });

  it("hasSwapTargets returns false when all others are fainted", () => {
    party[1].currentHp = 0;
    party[2].currentHp = 0;
    expect(machine.hasSwapTargets()).toBe(false);
  });

  describe("forced swap on faint", () => {
    // The foe acts first and takes the last health.
    beforeEach(() => {
      party[0].currentHp = 1;
      enemy.speed = 1;
      drainEvents(machine.submitAction({ type: "fight", technique: "scratch" }));
    });

    it("the player must choose, and it costs no turn", () => {
      expect(machine.state).toBe("FORCE_SWAP");
      const events = machine.submitForceSwap(1);
      expect(events.map((e) => e.message)).toEqual(["Player sent out Budaye!"]);
      drainEvents(events);
      expect(machine.player).toBe(party[1]);
      expect(machine.state).toBe("DECISION");
      expect(party[1].currentHp).toBe(party[1].maxHp);
    });

    it("refuses fainted targets", () => {
      party[1].currentHp = 0;
      expect(machine.submitForceSwap(1)).toHaveLength(0);
      expect(machine.state).toBe("FORCE_SWAP");
    });
  });

  it("submitForceSwap does nothing when not in FORCE_SWAP state", () => {
    expect(machine.submitForceSwap(1)).toHaveLength(0);
  });

  it("combat ends in loss when the last monster faints", () => {
    party[1].currentHp = party[2].currentHp = 0;
    party[0].currentHp = 1;
    machine.submitAction({ type: "fight", technique: "scratch" });
    expect(machine.outcome).toBe("lose");
  });

  // baseline/battle/battle-flow B14.
  it("tells of the swap as upstream", () => {
    const swapTexts = (partyIndex: number) => {
      const events = machine.submitAction({ type: "swap", partyIndex });
      drainEvents(events);
      return events.filter((e) => e.type.startsWith("swap")).map((e) => e.message);
    };
    expect(swapTexts(1)).toEqual(["Go Budaye!"]);
    expect(swapTexts(2)).toEqual(["Go Ignibus!", "Player sent out Ignibus!"]);
  });

  it("DP is preserved across swaps", () => {
    machine.darkPower = 3;
    machine.submitAction({ type: "swap", partyIndex: 1 });
    expect(machine.darkPower).toBe(3);
  });
});
