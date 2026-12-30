import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateDamage } from "../game/combat/formula";
import { CombatMachine, type CombatEvent } from "../game/combat/machine";
import { applyStatus } from "../game/combat/statusHandler";
import { STATUSES } from "../game/data/statuses";
import { TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";

// The numbers are upstream's, from baseline/battle/status-damage and status-control: 600 of 800 health,
// and techniques that take no health.

afterEach(() => vi.restoreAllMocks());

let mine: Monster;
let foe: Monster;
let machine: CombatMachine;
let dice: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  mine = Monster.spawn("rockitten", 10);
  foe = Monster.spawn("rockat", 10);
  for (const monster of [mine, foe]) {
    Object.assign(monster, { maxHp: 800, currentHp: 600 });
    for (const stat of ["melee", "ranged", "armor", "dodge", "speed"] as const) monster[stat] = 100;
    monster.techniques = [TECHNIQUES.scope];
  }
  foe.speed = 200; // So ours acts first, as upstream has it.
  machine = new CombatMachine(mine, foe, [mine, Monster.spawn("budaye", 5)]);
  machine.intro();
  dice = vi.spyOn(Math, "random").mockReturnValue(0);
});

function show(events: CombatEvent[]): string[] {
  for (const event of events) event.apply?.();
  return events.map((e) => e.message).filter(Boolean);
}

/** One turn. The texts of the statuses come after those of the techniques. */
function turn(technique = "scope"): string[] {
  machine.rechargeDarkPower();
  return show(machine.submitAction({ type: "fight", technique }));
}

describe("a status over five turns", () => {
  it.each([
    ["poison", [500, 400, 300, 200, 100], [600, 600, 600, 600, 600]],
    ["burn", [500, 400, 300, 200, 100], [600, 600, 600, 600, 600]],
    ["recover", [650, 700, 750, 800, 800], [600, 600, 600, 600, 600]],
    ["lifeleech", [550, 500, 450, 400, 400], [650, 700, 750, 800, 800]],
    ["festering", [600, 600, 600, 600, 600], [600, 600, 600, 600, 600]],
    ["hardshell", [600, 600, 600, 600, 600], [600, 600, 600, 600, 600]],
  ])("%s", (slug, ours, theirs) => {
    applyStatus(mine, slug, foe);
    const found = [0, 1, 2, 3, 4].map(() => {
      turn();
      return [mine.currentHp, foe.currentHp];
    });
    expect(found.map(([hp]) => hp)).toEqual(ours);
    expect(found.map(([, hp]) => hp)).toEqual(theirs);
    expect(mine.status?.slug).toBe(slug === "recover" ? undefined : slug);
  });

  it("is told at the end of the turn, in upstream's words", () => {
    applyStatus(mine, "poison");
    expect(turn().slice(-1)).toEqual(["Rockitten takes damage from the poison."]);
    mine.currentHp = 799;
    applyStatus(mine, "recover");
    expect(turn().slice(-2)).toEqual([
      "Rockitten recovers its lifeforce.",
      "ROCKITTEN can't heal any further.",
    ]);
  });
});

describe("a status that changes stats", () => {
  it.each([
    // Ours on the user, then on the target: Ram (melee, armor) and Splinter (ranged, armor).
    ["hardshell", [25, 42], [17, 28]],
    ["softened", [25, 42], [51, 85]],
    ["enraged", [51, 21], [25, 42]],
    ["sniping", [12, 85], [25, 42]],
    ["exhausted", [12, 21], [25, 42]],
    ["chargedup", [51, 85], [12, 21]],
    ["focused", [25, 42], [25, 42]],
    ["grabbed", [25, 21], [25, 42]],
  ])("%s", (slug, given, taken) => {
    const damages = () =>
      ["ram", "splinter"].map((t) => calculateDamage(mine, TECHNIQUES[t], foe).damage);
    expect(damages()).toEqual([25, 42]);
    applyStatus(mine, slug);
    expect(damages()).toEqual([25, 42]); // It starts at the end of the turn.
    mine.status = { ...mine.status!, isSettled: true };
    expect(damages()).toEqual(given);
    foe.status = mine.status;
    mine.status = null;
    expect(damages()).toEqual(taken);
  });

  it("charges up for one technique, and then the monster is exhausted for one", () => {
    turn("energyField");
    expect(mine.status?.slug).toBe("chargedup");
    expect(foe.status).toBeNull(); // It acted after ours, so it has got over it.
    turn("ram");
    expect(foe.currentHp).toBe(600 - 51);
    expect(mine.status?.slug).toBe("exhausted");
    turn("ram");
    expect(foe.currentHp).toBe(600 - 51 - 12);
    expect(mine.status).toBeNull();
  });
});

describe("one status after another", () => {
  it.each([
    ["poison", "burn", "burn"],
    ["poison", "hardshell", undefined],
    ["exhausted", "focused", undefined],
    ["hardshell", "focused", "focused"],
    ["enraged", "poison", "poison"],
    ["poison", "recover", "recover"],
    ["poison", "poison", "poison"],
  ])("%s, then %s: %s", (first, second, left) => {
    applyStatus(mine, first);
    applyStatus(mine, second);
    expect(mine.status?.slug).toBe(left);
  });
});

describe("a status that decides what a monster can do", () => {
  it("lets it sleep for a turn at least and six at most, and it does not pay for the turn", () => {
    const sleepFor = (die: number) => {
      applyStatus(mine, "noddingoff");
      dice.mockReturnValue(die);
      let turns = 0;
      while (mine.status) {
        expect(turn()[0]).toContain("Rockitten skips the turn!");
        expect(machine.darkPower).toBe(machine.maxDarkPower);
        turns++;
      }
      return turns;
    };
    expect(sleepFor(0.99)).toBe(1);
    expect(sleepFor(0)).toBe(6);
  });

  it("goes on when both sides sleep", () => {
    applyStatus(mine, "noddingoff");
    applyStatus(foe, "noddingoff");
    for (let i = 0; i < 6; i++) turn();
    expect([mine.status, foe.status, machine.state]).toEqual([null, null, "DECISION"]);
  });

  it("holds a grabbed monster in battle until the other side changes", () => {
    applyStatus(mine, "grabbed", foe);
    expect(machine.submitAction({ type: "swap", partyIndex: 1 })).toEqual([]);
    expect(machine.swapProblem()).toBe("Can't switch monsters.\nROCKITTEN is grabbed!");
    mine.currentHp = 0;
    machine.state = "FORCE_SWAP";
    show(machine.submitForceSwap(1));
    expect(machine.player.slug).toBe("budaye");
  });

  it("lets a monster with Die Hard keep 1 health, once", () => {
    applyStatus(mine, "diehard");
    mine.currentHp = 10;
    foe.techniques = [TECHNIQUES.ram];
    expect(turn()).toContain("ROCKITTEN fights through the pain.");
    expect(mine).toMatchObject({ currentHp: 1, status: null });
    turn();
    expect(mine.fainted).toBe(true);
  });

  it("strikes back from an elemental shield at a special technique only", () => {
    applyStatus(mine, "elementalshield");
    foe.techniques = [TECHNIQUES.ram];
    turn();
    expect(foe.currentHp).toBe(600);
    foe.techniques = [TECHNIQUES.electroplate];
    turn();
    expect(foe.currentHp).toBe(550);
  });
});

it("after the battle only poison and burns are left, and elements are as before", () => {
  for (const slug of Object.keys(STATUSES)) {
    applyStatus(mine, slug);
    foe.elements = ["water"];
    machine.leaveBattle();
    expect(mine.status?.slug).toBe(["poison", "burn"].includes(slug) ? slug : undefined);
    expect(foe.elements).toEqual(["earth"]);
    mine.status = null;
  }
});
