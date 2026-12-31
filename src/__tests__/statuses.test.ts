import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateDamage } from "../game/combat/formula";
import { CombatMachine, type CombatEvent } from "../game/combat/machine";
import { applyStatus, itemRefusal } from "../game/combat/statusHandler";
import type { ElementSlug } from "../game/data/elements";
import { STATUSES } from "../game/data/statuses";
import { TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS } from "../game/model/traits";

// The numbers are upstream's, from baseline/battle/status-damage and status-control: 600 of 800 health,
// and techniques that take no health.

afterEach(() => vi.restoreAllMocks());

let mine: Monster;
let foe: Monster;
let machine: CombatMachine;
let dice: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  mine = Monster.spawn("rockitten", 10, PLAIN_TRAITS);
  foe = Monster.spawn("rockat", 10, PLAIN_TRAITS);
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

  // Upstream's game crashes here: baseline/map/spyder_route5, faults.
  it("lifeleech ends when its giver faints", () => {
    applyStatus(mine, "lifeleech", foe);
    turn();
    foe.currentHp = 1;
    turn("ram");
    expect(foe.fainted).toBe(true);
    expect(mine.currentHp).toBe(550);
    expect(machine.outcome).toBe("win");
    machine.leaveBattle();
    expect(mine.status).toBeNull();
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

// Upstream crashes here: baseline/battle/spyder_dryadsgrove_aquemini, the fight with Petra.
it("lets go of a monster whose Lifeleech came from one that fainted, and the fight goes on", () => {
  const exapode = Monster.spawn("exapode", 50);
  const sumchon = Monster.spawn("sumchon", 50);
  const lead = Monster.spawn("rockitten", 60);
  machine = new CombatMachine(lead, exapode, [lead], new Map(), false, [exapode, sumchon], "Petra");
  machine.intro();
  applyStatus(lead, "lifeleech", exapode);
  exapode.currentHp = 1;
  lead.techniques = [TECHNIQUES.ram];
  turn("ram");
  expect(exapode.fainted).toBe(true);
  expect(machine.enemy).toBe(sumchon);
  expect(lead.status).toBeNull();
  const { currentHp } = sumchon;
  turn("ram");
  expect(sumchon.currentHp).toBeLessThan(currentHp);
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

  it.each(["grabbed", "stuck"])("holds a %s monster in battle until the foe changes", (slug) => {
    applyStatus(mine, slug, foe);
    expect(machine.submitAction({ type: "swap", partyIndex: 1 })).toEqual([]);
    expect(machine.swapProblem()).toBe(`Can't switch monsters.\nROCKITTEN is ${slug}!`);
    mine.currentHp = 0;
    machine.state = "FORCE_SWAP";
    show(machine.submitForceSwap(1));
    expect(machine.player.slug).toBe("budaye");
  });

  // The first die is the status's own. Upstream's chances: status-control B2 to B5.
  it.each([
    ["flinching", 0.4, "Rockitten used Ram!", 600, "flinching"],
    ["flinching", 0.6, "Rockitten skips the turn!", 600, undefined],
    ["wild", 0.2, "Rockitten used Ram!", 600, "wild"],
    ["wild", 0.3, "Rockitten skips the turn!", 500, "wild"],
    ["charmed", 0.4, "Rockitten used Ram!", 600, "charmed"],
    [
      "charmed",
      0.6,
      "Rockitten used Ram!\nRockitten is too smitten!\nIt missed...",
      600,
      "charmed",
    ],
    [
      "confused",
      0.4,
      "Rockitten used Ram!\nROCKITTEN gets muddled and not STRUGGLE!",
      600,
      "confused",
    ],
    ["confused", 0.6, "Rockitten used Struggle!", 600, "confused"],
  ])("%s with the die %s", (slug, die, text, health, left) => {
    mine.techniques = [TECHNIQUES.ram];
    applyStatus(mine, slug);
    // Ours only: the choice of the foe comes first.
    dice.mockReturnValueOnce(0).mockReturnValueOnce(die);
    const texts = turn(slug === "confused" ? "struggle" : "ram");
    expect(texts.find((t) => t.startsWith("Rockitten"))).toBe(text);
    expect(mine.currentHp).toBe(health);
    expect(mine.status?.slug).toBe(left);
  });

  it("never lets a confused monster use what confuses", () => {
    mine.techniques = [TECHNIQUES.pollenBlast];
    applyStatus(mine, "confused");
    expect(turn("pollenBlast")[0]).toBe("Rockitten skips the turn!");
  });

  it("hurts a harpooned monster as it goes back, and as it comes in", () => {
    applyStatus(mine, "harpooned");
    show(machine.submitAction({ type: "swap", partyIndex: 1 }));
    expect(mine.currentHp).toBe(500);
    show(machine.submitAction({ type: "swap", partyIndex: 0 }));
    expect(mine.currentHp).toBe(400);
    mine.currentHp = 90;
    expect(show(machine.submitAction({ type: "swap", partyIndex: 1 }))).toContain(
      "Rockitten fainted!",
    );
    expect(machine.state).toBe("DECISION");
  });

  it("keeps items from a monster in lockdown", () => {
    machine.inventory.set("potion", 1);
    applyStatus(mine, "lockdown");
    const action = { type: "item", itemSlug: "potion", targetIndex: 0 } as const;
    expect(machine.submitAction(action)).toEqual([]);
    expect(itemRefusal(mine)).toBe("Items cannot be used on ROCKITTEN while it is locked down.");
    mine.status = null;
    expect(machine.submitAction(action)).not.toEqual([]);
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

  // Its health was 600. Ram takes 25, and what comes back is the same or an eighth.
  it.each([
    ["elementalshield", "ram", 600, 575],
    ["elementalshield", "electroplate", 550, 600],
    ["prickly", "ram", 500, 575],
    ["prickly", "splinter", 600, 558],
    ["feedback", "ram", 600, 575],
    ["feedback", "splinter", 500, 558],
    ["retaliate", "ram", 575, 575],
    ["retaliate", "electroplate", 600, 600],
    ["revenge", "ram", 575, 600],
  ])("%s strikes back at %s or not", (slug, technique, theirs, ours) => {
    applyStatus(mine, slug);
    foe.techniques = [TECHNIQUES[technique]];
    dice.mockReturnValue(0.5); // It hits, and Splinter does not blind.
    turn();
    expect([foe.currentHp, mine.currentHp]).toEqual([theirs, ours]);
  });
});

describe("a technique that depends on the foe's status", () => {
  const useOn = (technique: string) => turn(technique).length > 0;

  it("can be chosen only while the foe has it, or has not", () => {
    mine.techniques = [TECHNIQUES.dreamwalk, TECHNIQUES.altitude];
    expect(machine.techniqueProblem(TECHNIQUES.dreamwalk)).toBe("Only while Rockat is asleep.");
    expect([useOn("dreamwalk"), useOn("altitude")]).toEqual([false, true]);
    applyStatus(foe, "noddingoff");
    expect(useOn("dreamwalk")).toBe(true);
    applyStatus(foe, "grabbed");
    expect([useOn("dreamwalk"), useOn("altitude")]).toEqual([false, false]);
  });

  it("gives way to Struggle when nothing else can be chosen, on either side", () => {
    mine.techniques = [TECHNIQUES.dreamwalk];
    foe.techniques = [TECHNIQUES.dreamwalk];
    expect(machine.playerTechniques().map((t) => t.slug)).toEqual(["struggle"]);
    const texts = turn("struggle").join();
    expect(texts).toContain("Rockitten used Struggle!");
    expect(texts).toContain("Rockat used Struggle!");
  });
});

describe("a technique that takes longer than its turn", () => {
  it("hides its user, who comes back with a hit at the end of the turn", () => {
    foe.techniques = [TECHNIQUES.ram];
    dice.mockReturnValue(0.5);
    const events = machine.submitAction({ type: "fight", technique: "altitude" });
    const seen = events.map((e) => {
      e.apply?.();
      return [e.message.split("\n")[0], mine.isHidden, mine.currentHp, foe.currentHp];
    });
    expect(seen.slice(1)).toEqual([
      ["Rockitten used Altitude!", true, 600, 600],
      ["Rockat used Ram!", true, 600, 600],
      ["", false, 600, 600],
      ["Rockitten used Hawk!", false, 600, 549],
    ]);
  });

  it("brings the hidden one back, also if it falls asleep or its foe faints", () => {
    foe.techniques = [TECHNIQUES.sleepingPowder];
    turn("altitude");
    expect(mine).toMatchObject({ isHidden: false });
    mine.status = null;
    foe.status = { slug: "wild", turns: 0, isSettled: true };
    foe.currentHp = 1;
    dice.mockReturnValue(0.5);
    turn("altitude");
    expect(foe.fainted).toBe(true);
    expect(mine.isHidden).toBe(false);
  });

  it("hits again three turns after Combat Clone, once, if its user is still there", () => {
    dice.mockReturnValue(0.5);
    turn("combatClone");
    // Its shield has struck back at Scope.
    mine.status = null;
    foe.currentHp = 600;
    expect([...turn(), ...turn()].join()).not.toContain("Combat Clone");
    expect(turn().join()).toContain("Rockitten used Combat Clone!");
    expect(foe.currentHp).toBe(600 - 51); // Power 3, on 7 + 10 for a level.
    for (let i = 0; i < 4; i++) turn();
    expect(foe.currentHp).toBe(600 - 51);
  });

  it("gives back Dark Power for the other techniques", () => {
    mine.techniques = ["pouch", "ram", "boulder", "splinter"].map((t) => TECHNIQUES[t]);
    expect(turn("pouch")).toContain("2 Dark Power back! (5/5)");
  });
});

it("finds money, and a miss hurts the user", () => {
  dice.mockReturnValue(0.5);
  expect(turn("goldDigger").join()).toContain("ROCKITTEN gets $  17!");
  expect([machine.foundMoney, mine.currentHp, foe.currentHp]).toEqual([17, 600, 600]);
  dice.mockReturnValue(0.7);
  turn("goldDigger");
  expect([machine.foundMoney, mine.currentHp]).toEqual([17, 583]);
});

describe("types that a status does not harm, or harms more", () => {
  it.each([
    ["tinder", "fire", "Rockat is immune to Burn", undefined, 600],
    ["spitPoison", "venom", "Rockat is immune to Poison", undefined, 600],
    ["tinder", "frost", "Rockat takes damage from burns.", "burn", 400],
    ["tinder", "venom", "Rockat takes damage from burns.", "burn", 500],
  ])("%s on %s", (technique, type, text, status, health) => {
    foe.elements = [type as ElementSlug, "earth"];
    mine.melee = mine.ranged = 0;
    mine.techniques = [TECHNIQUES[technique]];
    expect(turn(technique).join()).toContain(text);
    expect([foe.status?.slug, foe.currentHp]).toEqual([status, health]);
  });

  it("an immune monster keeps the status that it has", () => {
    foe.elements = ["fire"];
    applyStatus(foe, "poison");
    applyStatus(foe, "burn");
    expect(foe.status?.slug).toBe("poison");
  });

  it("a burn ends when its monster becomes a fire one", () => {
    applyStatus(foe, "burn");
    foe.elements = ["fire"];
    expect(turn().join()).toContain("Rockat is immune to Burn");
    expect([foe.status, foe.currentHp]).toEqual([null, 600]);
  });

  it("a burn that came while a fire monster had another type ends with the battle", () => {
    const agnite = Monster.spawn("agnite", 10, PLAIN_TRAITS);
    machine.party.push(agnite);
    agnite.elements = ["water"];
    applyStatus(agnite, "burn");
    machine.leaveBattle();
    expect(agnite).toMatchObject({ status: null, elements: ["fire"] });
  });

  it("Suck Poison on a venom monster ends the poison", () => {
    applyStatus(mine, "poison");
    foe.elements = ["venom"];
    expect(turn("suckPoison").join()).toContain("Rockat is immune to Poison");
    expect([mine.status, foe.status]).toEqual([null, null]);
  });
});

it("Suck Poison gives the user's poison to the foe", () => {
  applyStatus(mine, "poison");
  turn("suckPoison");
  expect([mine.status, foe.status?.slug]).toEqual([null, "poison"]);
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
