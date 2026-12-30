import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearSave, hasSave, loadGame, saveGame } from "../game/save";
import { worldBag } from "../game/item/bag";
import { bagOf, session, type BattleResult } from "../game/session";
import { Monster } from "../game/model/Monster";
import { SKILL_NODES, skillTree } from "../game/skilltree";

// In-memory localStorage shim for vitest's node environment. save.ts wraps
// every storage call in try/catch, but we want the actual round-trip
// behaviour exercised here.
class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
}

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
});

afterEach(() => {
  delete (globalThis as unknown as { localStorage?: MemoryStorage }).localStorage;
});

describe("save helpers", () => {
  it("hasSave returns false when no save exists", () => {
    expect(hasSave()).toBe(false);
  });

  it("hasSave returns true after saveGame", () => {
    saveGame();
    expect(hasSave()).toBe(true);
  });

  it("clearSave removes the persisted save", () => {
    saveGame();
    expect(hasSave()).toBe(true);
    clearSave();
    expect(hasSave()).toBe(false);
  });

  it("clearSave resets in-memory session to defaults", () => {
    // Mutate session state to simulate a partial playthrough
    session.player.name = "Frodo";
    session.player.money = 9999;
    session.player.gameVariables.set("scenario_choice", "spyder_campaign");
    session.skillEncounter = 42;

    clearSave();

    expect(session.player.name).toBe("Player");
    expect(session.player.money).toBe(500);
    expect(session.player.gameVariables.has("scenario_choice")).toBe(false);
    expect(session.skillEncounter).toBe(0);
  });

  it("loads skill progress from a save without `passed`", () => {
    clearSave();
    saveGame();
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
    loadGame();

    expect(session.skillEncounter).toBe(9);
    expect(session.skillStates["K.OA.A.5"]).toEqual({ box: 0, lastSeen: 9 });
    expect(session.skillStates["K.OA.A.2"]).toEqual({ box: 2, lastSeen: 8, passed: true });
    expect(skillTree.isUnlocked("1.OA.C.6")).toBe(true);
    expect(skillTree.isUnlocked("1.OA.D.7")).toBe(false);

    saveGame();
    clearSave();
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
    clearSave();
    session.player.name = "Frodo";
    session.player.money = 777;
    session.monsterStorage = [Monster.spawn("budaye", 7)];
    SKILL_NODES.forEach(({ id }, i) => {
      session.skillStates[id] = { box: 3, lastSeen: 480 + i, passed: true };
    });
    session.skillEncounter = 500;
    saveGame();
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    damage(save, save.skillStates);
    clearSave();
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    loadGame();

    expect(session.player).toMatchObject({ name: "Frodo", money: 777 });
    expect(session.monsterStorage.map(({ slug, level }) => [slug, level])).toEqual([["budaye", 7]]);
    const good = SKILL_NODES.filter(({ id }) => id !== "K.OA.A.2");
    expect(good.map(({ id }) => session.skillStates[id])).toEqual(
      good.map(({ id }) => ({
        box: 3,
        lastSeen: 480 + SKILL_NODES.findIndex((n) => n.id === id),
        passed: true,
      })),
    );
    expect(skillTree.getState("K.OA.A.2")!.passed).toBe(true);
    const asked = new Set(Array.from({ length: 28 }, () => skillTree.getNextProblem().standard));
    expect(asked.size).toBe(SKILL_NODES.length);
  });

  it.each([null, 5, "x", [], undefined])("loads a save with %j as its skills", (skillStates) => {
    clearSave();
    saveGame();
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    localStorage.setItem("arithmon_save", JSON.stringify({ ...save, skillStates }));
    loadGame();
    expect(skillTree.getNextProblem().standard).toBe("K.OA.A.5");
  });

  it("clearSave followed by loadGame yields no resume", () => {
    saveGame();
    clearSave();
    expect(loadGame()).toBeNull();
  });

  it("loads monsters saved before their data came from upstream", () => {
    const old = (slug: string, techniques: string[]) => ({
      slug,
      level: 9,
      totalXp: 729,
      currentHp: 30,
      techniques,
    });
    saveGame();
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.monsters = [
      old("squabbit", ["scratch", "pounce", "bodySlam"]), // we made these techniques up
      old("squabbit", ["noSuchTechnique"]),
      old("snarlon", ["ram"]), // not a monster of this campaign
    ];
    save.monsterStorage = [old("snarlon", ["ram"]), old("budaye", ["stick"])];
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    expect(loadGame()).not.toBeNull();
    const facts = session.player.monsters.map((m) => ({
      slug: m.slug,
      level: m.level,
      hp: m.currentHp,
      techniques: m.techniques.map((t) => t.slug),
    }));
    expect(facts).toEqual([
      { slug: "squabbit", level: 9, hp: 30, techniques: ["scratch", "pounce", "bodySlam"] },
      {
        slug: "squabbit",
        level: 9,
        hp: 30,
        techniques: ["thunderball", "shadowBoxing", "quicksand", "fledgling"],
      },
    ]);
    expect(session.monsterStorage.map((m) => m.slug)).toEqual(["budaye"]);
  });

  it("keeps every battle result", () => {
    const results: BattleResult[] = [
      { opponent: "graf", outcome: "won", location: "spyder_route2", turns: 3, timestamp: 1.5 },
      { opponent: "graf", outcome: "lost" },
    ];
    session.battleResults = results;
    saveGame();
    session.battleResults = [];
    loadGame();
    expect(session.battleResults).toEqual(results);
  });

  it("reads a save that has only the last outcome of each trainer, or none", () => {
    saveGame();
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    delete save.battleResults;
    session.battleResults = [{ opponent: "graf", outcome: "won" }];
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame();
    expect(session.battleResults).toEqual([]);

    save.battleOutcomes = { graf: "won", marion: "lost", roddick: "fled" };
    localStorage.setItem("arithmon_save", JSON.stringify(save));
    loadGame();
    expect(session.battleResults).toEqual([
      { opponent: "graf", outcome: "won" },
      { opponent: "marion", outcome: "lost" },
    ]);
  });

  it("loads an old save with an item that the game no longer has", () => {
    session.player.inventory = new Map([["potion", 2]]);
    saveGame();
    const save = JSON.parse(localStorage.getItem("arithmon_save")!);
    save.player.inventory = { old_item: 1, potion: 2, tm_avalanche: 1 };
    delete save.npcBags;
    localStorage.setItem("arithmon_save", JSON.stringify(save));

    expect(loadGame()).not.toBeNull();

    const { inventory } = session.player;
    expect(worldBag(inventory).map((e) => e.item.name)).toEqual(["Potion", "TM: Avalanche"]);
    // It is still there, in case the game gets the item back.
    expect(inventory.get("old_item")).toBe(1);
    expect(session.npcBags.size).toBe(0);
  });

  it("keeps the items of other characters", () => {
    bagOf(session, "spyder_dojo_kataro").set("wood_berry", 1);
    saveGame();
    session.npcBags = new Map();
    loadGame();
    expect(bagOf(session, "spyder_dojo_kataro").get("wood_berry")).toBe(1);
  });
});
