import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CombatMachine, type CombatEvent } from "../game/combat/machine";
import { applyStatus } from "../game/combat/statusHandler";
import { TECHNIQUES, type TechniqueDef } from "../game/data/techniques";
import { readyCampaignEvents } from "../game/event/campaignEvents";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createCondition } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import type { Plague } from "../game/model/plague";
import { loadGame, saveGame } from "../game/save";
import { resetSession, session } from "../game/session";

// Upstream's numbers and words: baseline/mechanic/plague and baseline/mechanic/quarantine.

const monster = (plague: Plague | null = null, slug = "nut") =>
  Object.assign(Monster.spawn(slug, 14), { plague });
const illnesses = (monsters: Monster[]) => monsters.map((m) => m.plague);

beforeEach(resetSession);
afterEach(() => vi.restoreAllMocks());

describe("in battle", () => {
  const tackle: TechniqueDef = { ...TECHNIQUES.ram, accuracy: 1 };

  /** One turn in which only the player's Nut can be ill at first. The foe's attack always comes second. */
  function turn(mine: Plague | null, theirs: Plague | null, dice: number) {
    const [nut, foe] = [monster(mine), monster(theirs, "rockitten")];
    nut.techniques = foe.techniques = [tackle];
    const machine = new CombatMachine(nut, foe);
    machine.intro();
    vi.spyOn(Math, "random").mockReturnValue(dice);
    const events = machine.submitAction({ type: "fight", technique: "ram" });
    const before = foe.plague;
    const told = (list: CombatEvent[]) => list.flatMap((e) => e.message.split("\n"));
    for (const event of events) event.apply?.();
    return { nut, foe, before, texts: told(events), darkPower: machine.darkPower };
  }

  it("passes to the foe in place of the attack, and only when it is told", () => {
    const { nut, foe, before, texts, darkPower } = turn("infected", null, 0.12);
    expect(texts).toEqual(
      expect.arrayContaining([
        "Ah ... Ahchoo! Nut sneezed on Rockitten.",
        "And the technique was lost.",
        "ROCKITTEN begins to sniffle.",
      ]),
    );
    expect([before, foe.plague, nut.plague]).toEqual([null, "infected", "infected"]);
    expect([foe.currentHp, darkPower]).toEqual([foe.maxHp, 5]);
  });

  it.each<[Plague | null, Plague | null, number, boolean]>([
    ["infected", null, 0.13, true],
    ["infected", "infected", 0, true],
    ["infected", "inoculated", 0, true],
    ["inoculated", null, 0, false],
    [null, null, 0, false],
  ])("%s against %s with the dice at %s: the attack goes through", (mine, theirs, dice, isHeld) => {
    const { foe, texts } = turn(mine, theirs, dice);
    expect(foe.plague).toBe(theirs);
    expect(foe.currentHp).toBeLessThan(foe.maxHp);
    expect(texts.includes("Ah ... Ah. NUT held in a sneeze.")).toBe(isHeld);
  });

  it("a sneeze uses up the charge, as each action does", () => {
    const [nut, foe] = [monster("infected"), monster(null, "rockitten")];
    nut.techniques = foe.techniques = [tackle];
    applyStatus(nut, "exhausted");
    const machine = new CombatMachine(nut, foe);
    machine.intro();
    vi.spyOn(Math, "random").mockReturnValue(0.12);
    for (const event of machine.submitAction({ type: "fight", technique: "ram" })) event.apply?.();
    expect([foe.plague, nut.status]).toEqual(["infected", null]);
  });
});

function makeContext(tileX = 1, tileY = 1): EventContext {
  return {
    scene: { scene: { key: "OverworldScene" } } as unknown as Phaser.Scene,
    session,
    player: { tileX, tileY, facing: "left" },
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
}

function run(...actions: string[]): void {
  const engine = new EventEngine([]);
  engine.runActions(
    "test",
    loadEventsFromYaml(`events: { A: { actions: ${JSON.stringify(actions)} } }`)[0].actions,
  );
  engine.update(makeContext(), 1 / 60);
}

const partyIs = (value: string) =>
  createCondition("party_infected", ["player", "spyderbite", value]).test(makeContext(), {
    id: 0,
    name: "",
    conditions: [],
    actions: [],
  });

describe("quarantine", () => {
  it.each<[string, (Plague | null)[], number, string[]]>([
    ["some", ["infected", null, "infected", "inoculated"], 2, ["some"]],
    ["all", ["infected", "infected"], 2, ["all"]],
    ["none", [null, "inoculated"], 0, ["none"]],
    ["nobody", [], 0, ["all", "none"]],
  ])("with %s infected", (_, party, taken, values) => {
    session.player.monsters = party.map((p) => monster(p));
    const all = [...session.player.monsters];
    expect(["all", "some", "none"].filter(partyIs)).toEqual(values);
    run("quarantine player,spyderbite,in");
    const { monsters } = session.kennels.quarantine;
    expect(monsters).toHaveLength(taken);
    expect(illnesses(monsters).every((p) => p === "inoculated")).toBe(true);
    expect(new Set([...session.player.monsters, ...monsters])).toEqual(new Set(all));
    run("quarantine player,spyderbite,out");
    expect(new Set(session.player.monsters)).toEqual(new Set(all));
  });

  it("gives one back by chance, and none to a full party", () => {
    session.player.monsters = [1, 2, 3].map(() => monster("infected"));
    run("quarantine player,spyderbite,in", "quarantine player,spyderbite,out,1");
    expect(session.player.monsters).toHaveLength(1);
    session.player.monsters = [1, 2, 3, 4, 5, 6].map(() => monster());
    run("quarantine player,spyderbite,out,1");
    expect(session.player.monsters).toHaveLength(6);
    expect(session.kennels.quarantine.monsters).toHaveLength(2);
  });

  it("the cure makes the party immune, and another's party stays as it is", () => {
    session.player.monsters = [monster("infected"), monster()];
    session.npcParties.set("spyder_billie", [monster()]);
    run("char_plague spyderbite,inoculated");
    expect(illnesses(session.player.monsters)).toEqual(["inoculated", "inoculated"]);
    expect(illnesses(session.npcParties.get("spyder_billie")!)).toEqual([null]);
    run("char_plague spyderbite,infected,spyder_billie");
    expect(illnesses(session.npcParties.get("spyder_billie")!)).toEqual(["infected"]);
  });
});

describe("the seizure in Candy Town", () => {
  it.each([
    ["Seen Candy + Infected", ["infected", null]],
    ["Teleport all infected", ["infected", "infected"]],
  ] as [string, (Plague | null)[]][])("%s: both in the hospital can help again", (name, party) => {
    const town = readFileSync("public/assets/events/spyder_candy_town.yaml", "utf8");
    const { actions } = loadEventsFromYaml(town).find((event) => event.name === name)!;
    session.player.monsters = party.map((p) => monster(p));
    const helpers = ["quarantine_garvan", "quarantine_qua2"];
    for (const helper of helpers) session.player.gameVariables.set(helper, "yes");
    const engine = new EventEngine([]);
    engine.runActions(
      "seizure",
      actions.filter(({ type }) => /quarantine|variable/.test(type)),
    );
    engine.update(makeContext(), 1 / 60);
    expect(helpers.map((helper) => session.player.gameVariables.has(helper))).toEqual([
      false,
      false,
    ]);
    expect(session.player.gameVariables.get("confiscation_done")).toBe("yes");
  });
});

describe("after the cure", () => {
  const events = (file: string) =>
    loadEventsFromYaml(readFileSync(`public/assets/events/${file}.yaml`, "utf8"));

  it.each([
    ["yes", ["inoculated", "inoculated"]],
    ["no", ["infected", null]],
  ])("an ill monster that comes into the party is well at once: %s", (cure, plagues) => {
    session.player.monsters = [monster("infected"), monster()];
    session.player.gameVariables.set("hospitalcure", cure);
    const late = readyCampaignEvents([]);
    new EventEngine(late).update(makeContext(1, 1), 1 / 60);
    expect(illnesses(session.player.monsters)).toEqual(plagues);
  });

  it.each([
    ["is empty", 0, "The cure!"],
    ["holds a monster", 1, "The Cure And The Others"],
  ])("the table tells of the ward only if it %s", (_, count, name) => {
    session.kennels.quarantine = { monsters: count ? [monster()] : [], visible: false };
    const ctx = makeContext(5, 7);
    const holds = events("spyder_candy_hospital3").filter((event) =>
      event.conditions
        .filter(({ type }) => type === "has_kennel")
        .some((c) => createCondition(c.type, c.args).test(ctx, event) === (c.operator === "is")),
    );
    expect(holds.map((event) => event.name)).toEqual([name]);
  });
});

describe("saves", () => {
  const place = { mapKey: "spyder_candy_cafe", tileX: 5, tileY: 3, facing: "down" };
  beforeEach(() => {
    const slots = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => slots.get(key) ?? null,
      setItem: (key: string, value: string) => void slots.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keep the illness, the immunity and the box", () => {
    session.player.monsters = [monster("infected"), monster()];
    run("quarantine player,spyderbite,in");
    session.player.monsters.push(monster("infected"));
    saveGame(1, place);
    resetSession();
    loadGame(1);
    expect(illnesses(session.player.monsters)).toEqual([null, "infected"]);
    expect(illnesses(session.kennels.quarantine.monsters)).toEqual(["inoculated"]);
  });

  /** The café of Candy Town after the enforcers, without its words and walks. */
  function visitCafe(frames: number) {
    const events = loadEventsFromYaml(
      readFileSync("public/assets/events/spyder_candy_cafe.yaml", "utf8"),
    ).map((event) => ({
      ...event,
      actions: event.actions.filter(({ type }) => /quarantine|lock|variable|monster/.test(type)),
    }));
    const ctx = makeContext(5, 3);
    const engine = new EventEngine(
      events.filter(({ name }) => /Quarantine|^Box|Released/.test(name)),
    );
    for (let i = 0; i < frames; i++) engine.update(ctx, 1 / 60);
    return ctx.controls.locked;
  }

  // Upstream locks the game for good here if the player never opened a PC.
  it.each([
    ["never opened a PC", false, false, ["nudiflot_male"]],
    ["never opened a PC, after a load", false, true, ["nudiflot_male"]],
    ["has a monster in the shelter", true, false, []],
  ])("a player whose whole party is taken goes on: %s", (_, hasStored, isLoaded, party) => {
    session.player.monsters = [monster("infected"), monster("infected")];
    if (hasStored) session.kennels.Kennel.monsters = [monster()];
    else session.kennels = {};
    session.player.gameVariables.set("confiscation_all", "yes");
    expect(visitCafe(1)).toBe(true);
    if (isLoaded) {
      saveGame(1, place);
      loadGame(1);
    }
    expect(visitCafe(3)).toBe(false);
    expect(session.player.monsters.map((m) => m.slug)).toEqual(party);
    expect(session.player.gameVariables.get("cafe_done")).toBe("yes");
    expect(session.kennels.quarantine.monsters).toHaveLength(2);
  });

  it("a player who releases the last monster of the shelter gets one", () => {
    session.player.monsters = [];
    session.player.gameVariables.set("cafe_done", "yes");
    session.kennels.Kennel.monsters = [monster()];
    visitCafe(3);
    expect(session.player.monsters).toEqual([]);
    session.kennels.Kennel.monsters = [];
    visitCafe(3);
    expect(session.player.monsters.map((m) => m.slug)).toEqual(["nudiflot_male"]);
  });

  // Upstream shuts in anyone who stands here once the enforcers have been in the town.
  it("a player who kept a monster is not shut in", () => {
    session.player.monsters = [monster()];
    session.player.gameVariables.set("confiscation_done", "yes");
    expect(visitCafe(3)).toBe(false);
    expect(session.player.monsters).toHaveLength(1);
    expect(session.player.gameVariables.get("cafe_done")).toBeUndefined();
  });

  it.each([
    ["yes", "inoculated"],
    ["no", null],
  ])("from before the illness, with the cure taken: %s", (cure, plague) => {
    session.player.monsters = [monster()];
    session.player.gameVariables.set("hospitalcure", cure);
    session.battleResults = [{ opponent: "spyder_greenwash_looten", outcome: "won" }];
    saveGame(1, place);
    const old = JSON.parse(localStorage.getItem("arithmon_save")!);
    delete old.player.monsters[0].plague;
    localStorage.setItem("arithmon_save", JSON.stringify(old));
    loadGame(1);
    expect(illnesses(session.player.monsters)).toEqual([plague]);
  });
});
