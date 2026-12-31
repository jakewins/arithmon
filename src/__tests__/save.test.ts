/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyStatus } from "../game/combat/statusHandler";
import { getAudioState, playMusic } from "../game/audio";
import "../game/event/engine";
import { createAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import {
  AUTOSAVE_SLOT,
  consumeSavedLocation,
  deleteSave,
  loadGame,
  readSlot,
  resetGame,
  SAVE_SLOTS,
  saveGame,
} from "../game/save";
import { worldBag } from "../game/item/bag";
import { SKILL_NODES, skillTree } from "../game/skilltree";
import { Monster } from "../game/model/Monster";
import { MONSTERS } from "../game/data/monsters";
import { addItem } from "../game/item/inventory";
import { bagOf, LOCKER, session, type BattleResult } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";

let storage: MemoryStorage;

beforeEach(() => {
  storage = new MemoryStorage();
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = storage;
  resetGame();
});

afterEach(() => {
  delete (globalThis as unknown as { localStorage?: MemoryStorage }).localStorage;
});

/** The boxes at the PC, in order: the name and the monsters in it. */
const boxes = () =>
  Object.entries(session.kennels).map(
    ([name, { monsters }]) => [name, monsters.map((m) => m.slug)] as const,
  );

const here = { mapKey: "spyder_paper_town", tileX: 14, tileY: 8, facing: "left" };

/** Written by the game of May 2026 (c874b0f), which had one save. Skills are cut to two. */
const SAVE_BEFORE_SLOTS = JSON.stringify({
  version: 1,
  player: {
    name: "Kid",
    gender: "male",
    template: "adventurer",
    money: 734,
    monsters: [
      { slug: "budaye", level: 7, totalXp: 400, currentHp: 12, techniques: ["ram"] },
      { slug: "nut", level: 3, totalXp: 27, currentHp: 0, techniques: [] },
    ],
    inventory: { potion: 2, tuxeball: 1 },
    variables: { got_starter: "yes" },
    darkPower: 3,
  },
  location: { mapKey: "spyder_route1", tileX: 5, tileY: 6, facing: "up" },
  faintTeleport: { mapKey: "spyder_bedroom", tileX: 6, tileY: 5 },
  skillStates: { "K.OA.A.2": { box: 4, lastSeen: 9 } },
  skillEncounter: 11,
  monsterStorage: [],
  monsterRegistry: { seen: ["budaye", "nut"], caught: ["budaye"] },
  battleOutcomes: { spyder_billie: "won" },
});

describe("saves", () => {
  it("brings back what was saved, and nothing from the game in progress", () => {
    const { player } = session;
    player.name = "Frodo";
    player.money = 9999;
    player.darkPower = 2;
    player.gameVariables.set("firstfightdue", "no");
    player.gameVariables.set("billie_choice", "dollfin");
    const monster = Monster.spawn("budaye", 5);
    monster.currentHp = 7;
    applyStatus(monster, "poison");
    player.monsters = [monster];
    session.skillEncounter = 42;
    session.skillStates["K.OA.A.2"] = { box: 3, lastSeen: 41 };
    session.bills = { bill_cathedral: 100 };
    session.kennels.Kennel.monsters = [Monster.spawn("nut", 3)];
    expect(saveGame(3, here)).toBe(true);
    // An older version in another tab stops in battle at a name in `status` that it does not know.
    expect(
      JSON.parse(storage.getItem("arithmon_save_3")!).player.monsters[0].status,
    ).toBeUndefined();

    player.gameVariables.set("later", "yes");
    player.money = 1;
    session.bills = {};
    expect(loadGame(3)).toBe(true);

    expect(session.player).toMatchObject({ name: "Frodo", money: 9999, darkPower: 2 });
    expect(session.player.gameVariables.toRecord()).toEqual({
      firstfightdue: "no",
      billie_choice: "dollfin",
    });
    expect(session.player.monsters).toMatchObject([
      { slug: "budaye", currentHp: 7, status: { slug: "poison" } },
    ]);
    expect(session.skillEncounter).toBe(42);
    expect(session.skillStates["K.OA.A.2"].box).toBe(3);
    expect(session.bills).toEqual({ bill_cathedral: 100 });
    expect(session.kennels.Kennel.monsters).toMatchObject([{ slug: "nut" }]);
    expect(consumeSavedLocation()).toEqual(here);
    expect(consumeSavedLocation()).toBeNull();
  });

  it("keep the playtime, and the day of each monster, but guess nothing for an older save", () => {
    session.playtime = 3599.7;
    session.player.monsters = [Monster.spawn("nut", 3)];
    const now = new Date();
    const day = [now.getMonth() + 1, now.getDate()];
    saveGame(1, here);
    resetGame();
    expect(session.playtime).toBe(0);
    loadGame(1);
    expect(session.playtime).toBe(3600);
    expect(session.player.monsters[0]).toMatchObject({ acquiredOn: day, ball: "tuxeball" });

    storage.setItem("arithmon_save", SAVE_BEFORE_SLOTS);
    loadGame(1);
    expect(session.playtime).toBe(0);
    expect(session.player.monsters.map((m) => m.acquiredOn)).toEqual([null, null]);
    // Also not at the next load.
    saveGame(1, here);
    loadGame(1);
    expect(session.player.monsters.map((m) => m.acquiredOn)).toEqual([null, null]);
  });

  it("keeps each slot apart, and a new game removes none", () => {
    for (const slot of SAVE_SLOTS) {
      session.player.name = `Player ${slot}`;
      saveGame(slot, here);
    }
    deleteSave(2);
    session.player.inventory.set("potion", 1);
    resetGame();
    expect(session.player.name).toBe("Red");
    expect(session.player.inventory.size).toBe(0);
    const names = SAVE_SLOTS.map(readSlot).map((slot) => slot.state === "used" && slot.name);
    expect(names).toEqual(["Player 1", false, "Player 3", "Player 4", "Player 5", "Player 6"]);
  });

  it.each([
    [[{ slug: "poisoned", turnsRemaining: 3 }], "poison"],
    [[{ slug: "burn", turnsRemaining: 1 }], "burn"],
    [[{ slug: "sleep", turnsRemaining: 2 }], undefined],
    [[{ slug: "gone" }], undefined],
  ])("loads the statuses of older versions: %j", (status, expected) => {
    const save = JSON.parse(SAVE_BEFORE_SLOTS) as { player: { monsters: { status: unknown }[] } };
    save.player.monsters[0].status = status;
    storage.setItem("arithmon_save", JSON.stringify(save));
    expect(loadGame(1)).toBe(true);
    expect(session.player.monsters[0].status?.slug).toBe(expected);
  });

  it("has the save from before the slots in slot 1, and does not change it", () => {
    storage.setItem("arithmon_save", SAVE_BEFORE_SLOTS);

    expect(readSlot(1)).toMatchObject({ state: "used", name: "Kid", time: undefined });
    expect(loadGame(1)).toBe(true);

    expect(session.player).toMatchObject({ money: 734, darkPower: 3, template: "adventurer" });
    expect(session.player.monsters).toMatchObject([
      { slug: "budaye", level: 7, totalXp: 400, currentHp: 12, techniques: [{ slug: "ram" }] },
      { slug: "nut", level: 3, currentHp: 0, status: null },
    ]);
    expect(Object.fromEntries(session.player.inventory)).toEqual({ potion: 2, tuxeball: 1 });
    expect(session.battleResults).toEqual([{ opponent: "spyder_billie", outcome: "won" }]);
    expect(session.skillStates["K.OA.A.2"]).toEqual({ box: 4, lastSeen: 9, passed: true });
    expect(consumeSavedLocation()).toMatchObject({ mapKey: "spyder_route1", facing: "up" });
    expect(storage.getItem("arithmon_save")).toBe(SAVE_BEFORE_SLOTS);
  });

  it.each([
    ["cotton_town", "spyder_cotton_town"],
    ["spyder_dragons_cave", "spyder_dragonscave"],
    ["spyder_dryads_grove", "spyder_dryadsgrove"],
    ["spyder_routeA", "spyder_routea"],
    ["spyder_routeB", "spyder_routeb"],
    ["spyder_routeC", "spyder_routec"],
  ])("finds a map by its old key %s, in each slot", (oldKey, mapKey) => {
    saveGame(1, here);
    const now = storage.getItem("arithmon_save")!.replace(here.mapKey, oldKey);
    const old = SAVE_BEFORE_SLOTS.replace("spyder_route1", oldKey);
    for (const slot of SAVE_SLOTS) {
      const key = slot === 1 ? "arithmon_save" : `arithmon_save_${slot}`;
      for (const raw of [now, old]) {
        storage.setItem(key, raw);
        expect(loadGame(slot)).toBe(true);
        const { tileX, tileY } = JSON.parse(raw).location;
        expect(consumeSavedLocation()).toMatchObject({ mapKey, tileX, tileY });
        expect(storage.getItem(key)).toBe(raw);
      }
    }
  });

  it("stops the tune of the game before a load, but not if the load fails", () => {
    saveGame(1, here);
    playMusic("music_town_theme");
    expect(loadGame(2)).toBe(false);
    expect(getAudioState().music).toBe("music_town_theme");
    expect(loadGame(1)).toBe(true);
    expect(getAudioState().music).toBeNull();
    expect(session.musicPlaying).toBeNull();
  });

  it("has a slot for the autosave action, apart from the player's slots", () => {
    session.mapKey = "spyder_bedroom";
    const player = { tileX: 2, tileY: 3, facing: "up" };
    createAction("autosave", []).start({ session, player } as unknown as EventContext);
    expect(SAVE_SLOTS.map((slot) => readSlot(slot).state)).toEqual(SAVE_SLOTS.map(() => "empty"));
    expect(loadGame(AUTOSAVE_SLOT)).toBe(true);
    expect(consumeSavedLocation()).toEqual({ mapKey: "spyder_bedroom", ...player });
  });

  it("keeps the old save if the browser refuses the new one", () => {
    session.player.name = "Old";
    saveGame(1, here);
    const before = storage.getItem("arithmon_save");
    session.player.name = "New";
    storage.isFull = true;
    expect(saveGame(1, here)).toBe(false);
    expect(storage.getItem("arithmon_save")).toBe(before);
  });

  it.each([
    ["is not JSON", "{damaged"],
    ["is null", "null"],
    ["is from a newer game", SAVE_BEFORE_SLOTS.replace('"version":1', '"version":2')],
    [
      "is on a map that the game does not have",
      SAVE_BEFORE_SLOTS.replace("spyder_route1", "no_map"),
    ],
  ])("leaves the game and the save alone if the save %s", (_, raw) => {
    session.player.name = "Frodo";
    storage.setItem("arithmon_save", raw);
    expect(readSlot(1).state).toBe("damaged");
    expect(loadGame(1)).toBe(false);
    expect(session.player.name).toBe("Frodo");
    expect(storage.getItem("arithmon_save")).toBe(raw);
  });

  it("loads a save with one thing wrong, or says that it cannot and changes nothing", () => {
    session.player.name = "Kid";
    session.player.monsters = [Monster.spawn("budaye", 7), Monster.spawn("nut", 5)];
    addItem(session.player.inventory, "potion");
    session.battleResults = [{ opponent: "spyder_billie", outcome: "won" }];
    session.skillStates = {};
    saveGame(1, here);
    const raw = storage.getItem("arithmon_save")!;
    const refused = new Set<string>();

    const damageAll = (part: any, path: string[]) => {
      for (const key of Object.keys(part)) {
        const good = part[key];
        for (const bad of [undefined, null, "x", 7, [], {}]) {
          part[key] = bad;
          storage.setItem("arithmon_save", JSON.stringify(save));
          resetGame();
          session.player.name = "Frodo";
          const { state } = readSlot(1);
          const what = `${[...path, key].join(".")} = ${JSON.stringify(bad)}`;
          expect(loadGame(1), what).toBe(state === "used");
          if (state === "damaged") {
            refused.add([...path, key].join("."));
            expect(session.player.name, what).toBe("Frodo");
          }
          for (const m of session.player.monsters) {
            expect(m.currentHp >= 0 && m.maxHp > 0 && m.level > 0, what).toBe(true);
          }
        }
        part[key] = good;
        if (good && typeof good === "object") damageAll(good, [...path, key]);
      }
    };
    const save = JSON.parse(raw);
    damageAll(save, []);

    expect([...refused]).toEqual(
      expect.arrayContaining(["version", "player.monsters", "player.monsters.0.level", "location"]),
    );
  });

  it("does not load a save of which it knows no monster", () => {
    const raw = SAVE_BEFORE_SLOTS.replace('"budaye"', '"new_one"').replace('"nut"', '"new_two"');
    storage.setItem("arithmon_save", raw);
    expect(readSlot(1)).toEqual({ state: "damaged", name: "Kid" });
    expect(loadGame(1)).toBe(false);
  });

  it("loads monsters saved before their data came from upstream", () => {
    const old = (slug: string, techniques: string[]) => ({
      slug,
      level: 9,
      totalXp: 729,
      currentHp: 30,
      techniques,
    });
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.monsters = [
      old("squabbit", ["scratch", "bite", "pounce", "bodySlam"]), // we made these techniques up
      old("squabbit", ["noSuchTechnique"]),
      old("snarlon", ["ram"]), // not a monster of this campaign
    ];
    save.monsterStorage = [old("snarlon", ["ram"]), old("budaye", ["stick"])];
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    expect(loadGame(1)).toBe(true);
    const facts = session.player.monsters.map((m) => ({
      slug: m.slug,
      level: m.level,
      techniques: m.techniques.map((t) => t.slug),
    }));
    expect(facts).toEqual([
      { slug: "squabbit", level: 9, techniques: ["gnaw", "crushingBite", "assault"] },
      {
        slug: "squabbit",
        level: 9,
        techniques: ["thunderball", "shadowBoxing", "quicksand", "fledgling"],
      },
    ]);
    expect(session.kennels.Kennel.monsters.map((m) => m.slug)).toEqual(["budaye"]);
  });

  it("loads skill progress from a save without `passed`", () => {
    resetGame();
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.skillStates = {
      "K.OA.A.5": { box: 0, lastSeen: 9 },
      "K.OA.A.2": { box: 2, lastSeen: 8 },
      // The old links opened 1.OA.C.6 without these two.
      "K.OA.A.4": { box: 0, lastSeen: 0 },
      "1.OA.B.4": { box: 0, lastSeen: 0 },
      "1.OA.C.6": { box: 1, lastSeen: 7 },
    };
    save.skillEncounter = 9;
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);

    expect(session.skillEncounter).toBe(9);
    expect(session.skillStates["K.OA.A.5"]).toEqual({ box: 0, lastSeen: 9 });
    expect(session.skillStates["K.OA.A.2"]).toEqual({ box: 2, lastSeen: 8, passed: true });
    expect(skillTree.isUnlocked("1.OA.C.6")).toBe(true);
    expect(skillTree.isUnlocked("1.OA.D.7")).toBe(false);

    saveGame(1, here);
    resetGame();
    expect(Object.values(session.skillStates).filter((s) => s.box > 0 || s.passed)).toEqual([]);
    expect(skillTree.isUnlocked("1.OA.C.6")).toBe(false);
  });

  it.each<[string, (save: Record<string, unknown>, states: Record<string, unknown>) => void]>([
    ["null skill", (_, states) => (states["K.OA.A.2"] = null)],
    ["text for a skill", (_, states) => (states["K.OA.A.2"] = "box 3")],
    ["no box", (_, states) => (states["K.OA.A.2"] = { lastSeen: 12 })],
    ["box 9", (_, states) => (states["K.OA.A.2"] = { box: 9, lastSeen: 12 })],
    ["box -1", (_, states) => (states["K.OA.A.2"] = { box: -1, lastSeen: 12 })],
    ["box 1.5", (_, states) => (states["K.OA.A.2"] = { box: 1.5, lastSeen: 12 })],
    ["no lastSeen", (_, states) => (states["K.OA.A.2"] = { box: 3 })],
    ["negative lastSeen", (_, states) => (states["K.OA.A.2"] = { box: 3, lastSeen: -5 })],
    ["unknown skill", (_, states) => (states["9.XX.A.1"] = { box: 3, lastSeen: 12 })],
    ["no encounter", (save) => delete save.skillEncounter],
    ["text for the encounter", (save) => (save.skillEncounter = "many")],
    ["encounter before the skills", (save) => (save.skillEncounter = 1)],
  ])("loads the rest of a save with damaged skill progress: %s", (_, damage) => {
    resetGame();
    session.player.name = "Frodo";
    session.player.money = 777;
    session.kennels.Kennel.monsters = [Monster.spawn("budaye", 7)];
    SKILL_NODES.forEach(({ id }, i) => {
      session.skillStates[id] = { box: 3, lastSeen: 480 + i, passed: true };
    });
    session.skillEncounter = 500;
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    damage(save, save.skillStates);
    resetGame();
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    loadGame(1);

    expect(session.player).toMatchObject({ name: "Frodo", money: 777 });
    expect(session.kennels.Kennel.monsters).toMatchObject([{ slug: "budaye", level: 7 }]);
    const good = SKILL_NODES.filter(({ id }) => id !== "K.OA.A.2");
    expect(good.map(({ id }) => session.skillStates[id])).toEqual(
      good.map(({ id }) => ({
        box: 3,
        lastSeen: 480 + SKILL_NODES.findIndex((n) => n.id === id),
        passed: true,
      })),
    );
    expect(skillTree.getState("K.OA.A.2")!.passed).toBe(true);
    const asked = new Set(Array.from({ length: 300 }, () => skillTree.getNextProblem().standard));
    expect(asked.size).toBe(SKILL_NODES.length);
  });

  it.each([null, 5, "x", [], undefined])("loads a save with %j as its skills", (skillStates) => {
    resetGame();
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    localStorage.setItem("arithmon_save", JSON.stringify({ ...save, skillStates }));
    loadGame(1);
    expect(skillTree.getNextProblem().standard).toBe("K.OA.A.5");
  });

  it("keeps every battle result", () => {
    const results: BattleResult[] = [
      { opponent: "graf", outcome: "won", location: "spyder_route2", turns: 3, timestamp: 1.5 },
      { opponent: "graf", outcome: "lost" },
    ];
    session.battleResults = results;
    saveGame(1, here);
    session.battleResults = [];
    loadGame(1);
    expect(session.battleResults).toEqual(results);
  });

  it("reads a save that has only the last outcome of each trainer, or none", () => {
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    delete save.battleResults;
    session.battleResults = [{ opponent: "graf", outcome: "won" }];
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);
    expect(session.battleResults).toEqual([]);

    save.battleOutcomes = { graf: "won", marion: "lost", roddick: "fled" };
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);
    expect(session.battleResults).toEqual([
      { opponent: "graf", outcome: "won" },
      { opponent: "marion", outcome: "lost" },
    ]);
  });

  const ROUTE2 = "spyder_route2";
  const billie = (outcome: string, location?: string) => ({
    opponent: "spyder_billie",
    outcome,
    location,
  });
  it.each([
    ["a loss counted as a win", "yes", [billie("lost", ROUTE2)], undefined],
    ["the same, in a save without maps", "yes", [billie("lost")], undefined],
    ["the player left before Billie", undefined, [billie("won", ROUTE2)], "yes"],
    ["won after a loss", "yes", [billie("lost"), billie("won", ROUTE2)], "yes"],
    ["won, in a save without maps", "yes", [billie("won")], "yes"],
    ["won, but maybe the first fight", undefined, [billie("won")], undefined],
    ["lost only the first fight", undefined, [billie("lost", "spyder_paper_town")], undefined],
    ["no result", "yes", [], "yes"],
    ["no result and not met", undefined, [], undefined],
    ["won, then lost", "yes", [billie("won", ROUTE2), billie("lost", ROUTE2)], "yes"],
    [
      "won, left early, then lost",
      undefined,
      [billie("won", ROUTE2), billie("lost", ROUTE2)],
      "yes",
    ],
    ["won, then a draw", undefined, [billie("won", ROUTE2), billie("draw", ROUTE2)], "yes"],
    [
      "won, then lost elsewhere",
      "yes",
      [billie("won", ROUTE2), billie("lost", "spyder_route4")],
      "yes",
    ],
    ["lost, then won", undefined, [billie("lost", ROUTE2), billie("won", ROUTE2)], "yes"],
    ["only lost", "yes", [billie("lost", ROUTE2), billie("lost", ROUTE2)], undefined],
    [
      "won the first fight, then lost",
      "yes",
      [billie("won", "spyder_paper_town"), billie("lost", ROUTE2)],
      undefined,
    ],
    ["maybe won, then lost", "yes", [billie("won"), billie("lost", ROUTE2)], "yes"],
  ])("knows if Billie on Route 2 is beaten: %s", (_name, saved, battleResults, expected) => {
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    Object.assign(save, { battleResults });
    save.player.variables = saved ? { route2billie: saved } : {};
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);
    expect(session.player.gameVariables.get("route2billie")).toBe(expected);
  });

  it.each([
    [{ healchoice: "done" }, "yes"],
    [{ healchoice: "no" }, "yes"],
    [{}, undefined],
  ])("knows from an older save if the player met the café's barmaid: %o", (variables, met) => {
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.variables = variables;
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);
    expect(session.player.gameVariables.get("introdcottoncafe2")).toBe(met);
    expect(session.player.gameVariables.has("healchoice")).toBe(false);
  });

  it.each([
    ["the choice of the Scoop", ["rockitten"], { billie_choice: "dollfin" }, "dollfin"],
    ["only the player's side", ["rockitten"], { myintrochoice: "grintot" }, "grintot"],
    ["no choice", ["rockitten"], {}, "budaye"],
    ["no choice and no monster yet", [], {}, undefined],
  ])(
    "gives Billie a first monster from an old save with %s",
    (_name, slugs, variables, expected) => {
      session.player.monsters = slugs.map((slug) => Monster.spawn(slug, 5));
      saveGame(1, here);
      const save = JSON.parse(localStorage.getItem("arithmon_save")!);
      save.player.variables = variables;
      localStorage.setItem("arithmon_save", JSON.stringify(save));
      loadGame(1);
      expect(session.player.gameVariables.get("billie_choice")).toBe(expected);
    },
  );

  // In the first Route 3 Zoolander gave none, and nobody can fight her again after a win.
  it.each([
    ["won without one", "won", {}, 1],
    ["won with one", "won", { sledgehammer: 1 }, 1],
    ["won with two", "won", { sledgehammer: 2 }, 2],
    ["lost without one", "lost", {}, undefined],
  ])("gives the sledgehammer to who beat Zoolander: %s", (_name, outcome, inventory, expected) => {
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    delete save.battleResults;
    save.battleOutcomes = { spyder_route3_zoolander: outcome };
    save.player.inventory = inventory;
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    expect(loadGame(1)).toBe(true);
    expect(session.player.inventory.get("sledgehammer")).toBe(expected);
  });

  describe("the towns on the map of the phone", () => {
    const load = (change: (save: Record<string, any>) => void) => {
      saveGame(1, here);
      const save = JSON.parse(localStorage.getItem("arithmon_save")!);
      change(save);
      const text = JSON.stringify(save);
      localStorage.setItem("arithmon_save", text);
      session.seenTowns = ["candy_town"];
      expect(loadGame(1)).toBe(true);
      expect(localStorage.getItem("arithmon_save")).toBe(text);
      return session.seenTowns;
    };

    it("come back with the money in the bank", () => {
      session.bank = 300;
      expect(load(() => (session.bank = 0))).toEqual(session.seenTowns);
      expect(session.bank).toBe(300);
      load((save) => delete save.bank);
      expect(session.bank).toBe(0);
    });

    it("come back with the missions", () => {
      session.missions = ["spyder_maniac_achievement1"];
      load(() => (session.missions = []));
      expect(session.missions).toEqual(["spyder_maniac_achievement1"]);
      load((save) => delete save.missions);
      expect(session.missions).toEqual([]);
    });

    it("come back with the contacts, and with Dante's two if an older version dropped them", () => {
      const mom = { slug: "spyder_papertown_mom", relation: "family", strength: 99, steps: 500 };
      session.contacts = [mom];
      load(() => (session.contacts = []));
      expect(session.contacts).toEqual([mom]);
      load((save) => delete save.contacts);
      expect(session.contacts).toEqual([]);
      load((save) => {
        delete save.contacts;
        save.player.steps = 700;
        save.player.inventory = { app_contacts: 1 };
      });
      expect(session.contacts).toEqual([
        { slug: "spyder_papertown_mom", relation: "family", strength: 100, steps: 700 },
        { slug: "spyder_dante", relation: "friend", strength: 80, steps: 700 },
      ]);
    });

    it("stay in a save, in their order", () => {
      session.seenTowns = ["leather_town", "cotton_town"];
      expect(load(() => {})).toEqual(["leather_town", "cotton_town"]);
    });

    it("come from what an older save knows", () => {
      const old = (change: (save: Record<string, any>) => void) =>
        load((save) => {
          delete save.seenTowns;
          save.player.inventory = {};
          change(save);
        });
      expect(old(() => {})).toEqual([]);
      const phone = { nu_phone: 1, app_banking: 1, app_map: 1 };
      expect(old((save) => (save.player.inventory = phone))).toEqual(["cotton_town", "paper_town"]);
      const inLeather = (save: Record<string, any>) => {
        save.player.inventory = phone;
        save.faintTeleport = { mapKey: "spyder_leather_center", tileX: 1, tileY: 1 };
        save.location = { ...save.location, mapKey: "spyder_flower_city" };
        // Cotton Town is not Candy Town, and an old result has no map.
        save.battleResults = [
          { opponent: "a", outcome: "won", location: "spyder_cotton_scoop" },
          { opponent: "b", outcome: "won" },
        ];
      };
      expect(old(inLeather)).toEqual(["cotton_town", "paper_town", "leather_town", "flower_city"]);
    });
  });

  const firstFight = (due?: string, end?: string) => ({
    ...(due && { firstfightdue: due }),
    ...(end && { firstfightend: end }),
  });
  it.each([
    ["it still comes", firstFight("yes"), [], "yes", 0, false],
    [
      "the battle is over",
      firstFight("yes"),
      [billie("lost", "spyder_paper_town")],
      "no",
      1,
      false,
    ],
    ["Billie still talks", firstFight("no", "yes"), [billie("lost")], "no", 1, true],
    ["the same, without results", firstFight("no", "yes"), [], "no", 1, true],
    ["from before there was such a fight", {}, [], "no", 1, false],
    ["long ago", firstFight("no", "no"), [billie("won", "spyder_paper_town")], "no", 1, false],
  ])("knows the first fight: %s", (_name, variables, battleResults, due, scrolls, isHealed) => {
    const nut = Monster.spawn("nut", 5);
    nut.currentHp = 0;
    session.player.monsters = [nut];
    session.player.inventory = new Map([["friendship_scroll", 1]]);
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    Object.assign(save, { battleResults });
    save.player.variables = variables;
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame(1);
    const { gameVariables, inventory, monsters } = session.player;
    expect(gameVariables.get("firstfightdue")).toBe(due);
    expect(gameVariables.get("firstfightend")).not.toBe("yes");
    expect(inventory.get("friendship_scroll") ?? 0).toBe(scrolls);
    expect(monsters[0].currentHp > 0).toBe(isHealed);
  });

  it("starts no first fight without a monster", () => {
    session.player.monsters = [];
    saveGame(1, here);
    loadGame(1);
    expect(session.player.gameVariables.has("firstfightdue")).toBe(false);
  });

  it("loads an old save with an item that the game no longer has", () => {
    session.player.inventory = new Map([["potion", 2]]);
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.inventory = { old_item: 1, potion: 2, tm_avalanche: 1 };
    delete save.npcBags;
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    expect(loadGame(1)).toBe(true);

    const { inventory } = session.player;
    expect(worldBag(inventory).map((e) => e.item.name)).toEqual(["Potion", "TM: Avalanche"]);
    // It is still there, in case the game gets the item back.
    expect(inventory.get("old_item")).toBe(1);
    expect(session.npcBags.size).toBe(0);
  });

  it("keeps the boxes at the PC, their order and the locker", () => {
    session.kennels = {
      Kennel_1: { monsters: [Monster.spawn("nut", 4)], visible: true },
      quarantine: { monsters: [Monster.spawn("budaye", 5)], visible: false, limit: 3 },
      Kennel: { monsters: [], visible: true },
    };
    addItem(bagOf(session, LOCKER), "potion", 4);
    const before = JSON.stringify(boxes());
    saveGame(1, here);
    resetGame();
    loadGame(1);
    expect(JSON.stringify(boxes())).toBe(before);
    expect(session.kennels.quarantine).toMatchObject({ visible: false, limit: 3 });
    expect(bagOf(session, LOCKER).get("potion")).toBe(4);
  });

  it.each([
    ["one", 1, 0, [["Kennel", 1]]],
    ["a full box", 30, 0, [["Kennel", 30]]],
    ["one too many", 31, 0, [["Kennel_1", 30], ["Kennel", 1]]], // prettier-ignore
    ["many, with some in the box", 75, 4, [["Kennel_1", 30], ["Kennel_2", 30], ["Kennel", 19]]], // prettier-ignore
  ])("puts monsters from before the PC in boxes: %s", (_, stored, inBox, expected) => {
    // From the version that kept the seventh monster in `monsterStorage`.
    const names = Object.keys(MONSTERS);
    const old = (i: number) => ({
      slug: names[i],
      level: 1 + (i % 50),
      totalXp: (1 + (i % 50)) ** 3,
      currentHp: i % 3,
      techniques: [],
    });
    const all = Array.from({ length: inBox + stored }, (_, i) => old(i));
    saveGame(1, here);
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.monsterStorage = all.slice(inBox);
    if (inBox === 0) delete save.kennels;
    else save.kennels = { Kennel: { monsters: all.slice(0, inBox), visible: true } };
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    // Twice: a second save and load must not add or lose any.
    for (let i = 0; i < 2; i++) {
      expect(loadGame(1)).toBe(true);
      expect(boxes().map(([name, slugs]) => [name, slugs.length])).toEqual(expected);
      expect(boxes().flatMap(([, slugs]) => slugs)).toEqual(all.map((m) => m.slug));
      expect(Object.values(session.kennels).every((kennel) => kennel.visible)).toBe(true);
      saveGame(1, here);
    }
  });

  it("keeps the items of other characters", () => {
    bagOf(session, "spyder_dojo_kataro").set("wood_berry", 1);
    saveGame(1, here);
    session.npcBags = new Map();
    loadGame(1);
    expect(bagOf(session, "spyder_dojo_kataro").get("wood_berry")).toBe(1);
  });
});
