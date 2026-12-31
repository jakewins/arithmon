import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { experienceFor } from "../game/combat/formula";
import { CombatMachine } from "../game/combat/machine";
import { MONSTERS } from "../game/data/monsters";
import { readyCampaignEvents } from "../game/event/campaignEvents";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { addItem, removeItem } from "../game/item/inventory";
import { heartThirds } from "../game/model/bond";
import { Monster } from "../game/model/Monster";
import { countStep } from "../game/model/steps";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { distanceText, setUnits } from "../game/units";
import { drainEvents } from "./_combatTestHelpers";
import { MemoryStorage } from "./_memoryStorage";

const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };
const readEvents = (file: string) =>
  loadEventsFromYaml(readFileSync(join(__dirname, "../../public/assets/events", file), "utf8"));

function makeContext(): EventContext {
  return {
    scene: { scene: { key: "OverworldScene" } } as unknown as Phaser.Scene,
    session,
    player: { tileX: 1, tileY: 1, facing: "left" },
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
}

function run(...actions: string[]): void {
  for (const action of actions) {
    const [type, args = ""] = action.split(/ (.*)/);
    createAction(type, args.split(",").filter(Boolean)).start(makeContext());
  }
}

const bonds = () => session.player.monsters.map((m) => m.bond);
const scroll = "friendship_scroll";

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
  session.player.monsters = [Monster.spawn("rockitten", 5), Monster.spawn("nut", 5)];
});

describe("the friendship scroll", () => {
  let engine: EventEngine;
  beforeEach(() => {
    engine = new EventEngine(readyCampaignEvents(readEvents("spyder.yaml")));
  });

  function walk(steps: number): void {
    for (let i = 0; i < steps; i++) {
      countStep(session);
      for (let frame = 0; frame < 3; frame++) engine.update(makeContext(), 1 / 60);
    }
  }
  const left = () => session.player.stepTrackers.steps_bonding?.left;

  // baseline/mechanic/bond B5 and B7 to B10.
  it("raises the bond of the party by 1 after each 1000 steps", () => {
    walk(10);
    expect(left()).toBeUndefined();
    addItem(session.player.inventory, scroll);
    walk(1);
    walk(999);
    expect(bonds()).toEqual([25, 25]);
    walk(1);
    expect(bonds()).toEqual([26, 26]);
    expect(left()).toBe(1000);
    walk(1000);
    expect(bonds()).toEqual([27, 27]);
  });

  it("goes on after a load, and rests while the scroll is gone", () => {
    addItem(session.player.inventory, scroll);
    walk(400);
    const before = left()!;
    saveGame(1, here);
    walk(5);
    loadGame(1);
    expect(left()).toBe(before);
    walk(300);
    expect(left()).toBe(before - 300);

    removeItem(session.player.inventory, scroll);
    walk(1000);
    expect(left()).toBe(0);
    expect(bonds()).toEqual([25, 25]);
    addItem(session.player.inventory, scroll);
    walk(1);
    expect(bonds()).toEqual([26, 26]);
  });

  it("starts again if an older version saved without the counter", () => {
    addItem(session.player.inventory, scroll);
    session.player.gameVariables.set("start_bonding", "yes");
    saveGame(1, here);
    loadGame(1);
    walk(1);
    expect(left()).toBe(1000);
  });
});

describe("the bond in a battle", () => {
  afterEach(() => void vi.restoreAllMocks());

  // baseline/mechanic/bond B3 and B4.
  it.each([
    [true, 15],
    [false, 25],
  ])(
    "falls with a faint only with the scroll (%s), and rises for each one beaten",
    (has, after) => {
      vi.spyOn(Math, "random").mockReturnValue(0.1);
      const [player, other] = session.player.monsters;
      if (has) addItem(session.player.inventory, scroll);
      const foes = [Monster.spawn("nut", 5), Monster.spawn("nut", 5)];
      const bag = session.player.inventory;
      const machine = new CombatMachine(player, foes[0], session.player.monsters, bag, false, foes);
      drainEvents(machine.intro());
      foes[0].currentHp = 1;
      player.speed = 1;
      drainEvents(machine.submitAction({ type: "fight", technique: "ram" }));
      expect(foes[0].fainted).toBe(true);
      expect([player.bond, other.bond]).toEqual([28, 25]);

      player.bond = 25;
      player.currentHp = 1;
      foes[1].speed = 0;
      drainEvents(machine.submitAction({ type: "fight", technique: "ram" }));
      expect(player.fainted).toBe(true);
      expect(player.bond).toBe(after);
    },
  );

  it("stays between 0 and 100, and shows as a heart", () => {
    const [monster] = session.player.monsters;
    monster.changeBond(-60);
    expect(monster.bond).toBe(0);
    monster.changeBond(160);
    expect(monster.bond).toBe(100);
    expect([0, 20, 21, 50, 51, 75, 76, 100].map(heartThirds)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});

// baseline/mechanic/bond B1 and B2.
it("starts a bond, and gives experience, by how a monster came", () => {
  const loser = Monster.spawn("nut", 10);
  const facts = (["unknown", "gifted", "traded", "purchased"] as const).map((origin) => {
    const monster = Monster.spawn("nut", 5);
    monster.acquire(origin);
    return [monster.bond, experienceFor(loser, monster, 1)];
  });
  expect(facts).toEqual([
    [25, 100],
    [30, 120],
    [10, 150],
    [20, 90],
  ]);
});

describe("set_monster_attribute", () => {
  // baseline/mechanic/bond B1 and baseline/mechanic/taste B11 and B12.
  it("sets what the campaign asks for, and ignores what it does not know", () => {
    session.player.monsters = [];
    run(
      "add_monster nut,20",
      "set_monster_attribute add_monster,name,RUFF",
      "set_monster_attribute add_monster,gender,male",
      "set_monster_attribute add_monster,acquisition,traded",
      "set_monster_attribute add_monster,gender,blue",
      "set_monster_attribute nobody,name,X",
    );
    const [ruff] = session.player.monsters;
    const facts = { name: "RUFF", gender: "male", acquisition: "traded", bond: 25, steps: 7 };
    ruff.steps = 7;
    expect(ruff).toMatchObject(facts);
    expect(ruff.nameWithSign).toBe("RUFF♂");
    saveGame(1, here);
    loadGame(1);
    expect(session.player.monsters[0]).toMatchObject(facts);
    session.player.monsters[0].evolveInto("bolt");
    expect(session.player.monsters[0]).toMatchObject({ slug: "bolt", ...facts, gender: "neuter" });
  });

  it("makes Billie's monsters on Route 2 male, female and female", () => {
    session.player.gameVariables.set("billie_choice", "rockitten");
    const actions = readEvents("spyder_route2.yaml")
      .flatMap((event) => event.actions)
      .filter(({ type, args }) =>
        type === "add_monster" ? args[2] === "spyder_billie" : type === "set_monster_attribute",
      );
    for (let i = 0; i < 5; i++) {
      session.npcParties.clear();
      for (const { type, args } of actions) createAction(type, args).start(makeContext());
      const genders = session.npcParties.get("spyder_billie")!.map((m) => m.gender);
      expect(genders).toEqual(["male", "female", "female"]);
    }
  });
});

// baseline/mechanic/taste B7.
it("draws a gender that the kind can have", () => {
  const signs = (slug: string) =>
    new Set(Array.from({ length: 60 }, () => Monster.spawn(slug, 5).nameWithSign));
  expect(signs("rockitten")).toEqual(new Set(["Rockitten♂", "Rockitten♀"]));
  expect(signs("nut")).toEqual(new Set(["Nut"]));
  for (const { slug, genders } of Object.values(MONSTERS)) {
    expect(genders).toContain(Monster.spawn(slug, 5).gender);
  }
});

// baseline/ui/player-card B5 and B9.
it("counts the steps of the player and the party, and gives them as a distance", () => {
  for (let i = 0; i < 100; i++) countStep(session);
  session.player.monsters.push(Monster.spawn("budaye", 5));
  countStep(session);
  expect(session.player.steps).toBe(101);
  expect(session.player.monsters.map((m) => m.steps)).toEqual([101, 101, 1]);
  const texts = [0, 10, 100, 1000, 1_234_567].map((steps) => distanceText(steps).value);
  expect(texts).toEqual(["0.0", "0.01", "0.1", "1.0", "1234.57"]);
  setUnits("imperial");
  expect(distanceText(10_000)).toEqual({ value: "6.21", unit: "mi" });
});
