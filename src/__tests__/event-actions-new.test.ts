import { describe, it, expect, beforeEach, vi } from "vitest";
import type { EventContext, EventDef, NpcState, Direction } from "../game/event/types";
import { EventEngine } from "../game/event/engine";
import { monsterInVariable } from "../game/event/monsterVariable";
import { createAction, createCondition } from "../game/event/registry";
import { storeMonster } from "../game/model/kennels";
import { bagOf, session } from "../game/session";
import { windowStub } from "./_windowStub";
import { TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";
import { addItem, getItemCount } from "../game/item/inventory";
import { createInventory } from "../game/item/inventory";
import { getStatus } from "../game/model/monsterRegistry";

const gameVariables = session.player.gameVariables;

function stubScene(): Phaser.Scene {
  return {} as unknown as Phaser.Scene;
}

function stubSceneWithUI(): Phaser.Scene {
  const { dom, game, scale, textures } = windowStub();
  const makeObj = (overrides: Record<string, unknown> = {}) => ({
    setDepth: vi.fn().mockReturnThis(),
    setScrollFactor: vi.fn().mockReturnThis(),
    setVisible: vi.fn().mockReturnThis(),
    setY: vi.fn().mockReturnThis(),
    setText: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
    getWrappedText: vi.fn((text: string) => text.split("\n")),
    y: 192,
    height: 48,
    ...overrides,
  });
  return {
    add: {
      rectangle: vi.fn(() => makeObj()),
      text: vi.fn(() => makeObj()),
      nineslice: vi.fn(() => makeObj()),
      dom,
    },
    game,
    scale,
    textures,
    input: {
      keyboard: {
        addKey: vi.fn(() => ({ isDown: false, _justDown: false, on: vi.fn(), off: vi.fn() })),
        removeKey: vi.fn(),
      },
    },
    scene: { launch: vi.fn(), isActive: vi.fn(() => false), key: "OverworldScene" },
  } as unknown as Phaser.Scene;
}

function makeCtx(overrides: Partial<EventContext> = {}): EventContext {
  return {
    scene: stubScene(),
    session,
    player: { tileX: 20, tileY: 19, facing: "up" as Direction },
    variables: gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map<string, NpcState>(),
    controls: { locked: false },
    ...overrides,
  };
}

function inZone(): { x: number; y: number; width: number; height: number } {
  return { x: 19, y: 18, width: 3, height: 3 };
}

function triggerEvent(event: EventDef, overrides: Partial<EventContext> = {}) {
  const engine = new EventEngine([event]);
  engine.update(makeCtx({ player: { tileX: 20, tileY: 19, facing: "down" }, ...overrides }), 0.016);
  return engine;
}

describe("clear_variable action", () => {
  it("removes a previously set variable", () => {
    gameVariables.set("to_clear", "value");
    triggerEvent({
      id: 100,
      name: "Clear",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "clear_variable", args: ["to_clear"] }],
      ...inZone(),
    });
    expect(gameVariables.has("to_clear")).toBe(false);
  });
});

describe("format_variable action", () => {
  beforeEach(() => gameVariables.remove("fmt_val"));

  it("converts a float string to int", () => {
    gameVariables.set("fmt_val", "3.7");
    triggerEvent({
      id: 101,
      name: "Format",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "format_variable", args: ["fmt_val", "int"] }],
      ...inZone(),
    });
    expect(gameVariables.get("fmt_val")).toBe("3");
  });

  it("converts an int string to float", () => {
    gameVariables.set("fmt_val", "5");
    triggerEvent({
      id: 102,
      name: "Format float",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "format_variable", args: ["fmt_val", "float"] }],
      ...inZone(),
    });
    expect(gameVariables.get("fmt_val")).toBe("5");
  });

  it("is a no-op for missing variable", () => {
    triggerEvent({
      id: 103,
      name: "Format missing",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "format_variable", args: ["fmt_val", "int"] }],
      ...inZone(),
    });
    expect(gameVariables.has("fmt_val")).toBe(false);
  });
});

describe("add_item action", () => {
  beforeEach(() => {
    session.player.inventory = createInventory();
  });

  it("adds items to player inventory", () => {
    triggerEvent({
      id: 110,
      name: "Add item",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_item", args: ["potion", "3"] }],
      ...inZone(),
    });
    expect(getItemCount(session.player.inventory, "potion")).toBe(3);
  });

  it("defaults to count 1", () => {
    triggerEvent({
      id: 111,
      name: "Add one",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_item", args: ["tuxeball"] }],
      ...inZone(),
    });
    expect(getItemCount(session.player.inventory, "tuxeball")).toBe(1);
  });

  it.each([
    { args: ["potion", "-1"], left: 1 },
    { args: ["potion", "-2"], left: 0 },
    // Upstream takes nothing if there are too few.
    { args: ["potion", "-3"], left: 2 },
    { args: ["potion", "0"], left: 2 },
    { args: ["prize"], left: 3 },
    { args: ["no_such_item"], left: 2 },
  ])("add_item $args leaves $left of 2 potions", ({ args, left }) => {
    addItem(session.player.inventory, "potion", 2);
    gameVariables.set("prize", "potion");
    triggerEvent({
      id: 112,
      name: "Change items",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_item", args }],
      ...inZone(),
    });
    expect(getItemCount(session.player.inventory, "potion")).toBe(left);
    expect(session.player.inventory.size).toBe(left ? 1 : 0);
  });

  it("gives the item to another character", () => {
    triggerEvent({
      id: 113,
      name: "Give berry",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_item", args: ["wood_berry", "1", "spyder_dojo_kataro"] }],
      ...inZone(),
    });
    expect(getItemCount(bagOf(session, "spyder_dojo_kataro"), "wood_berry")).toBe(1);
    expect(getItemCount(session.player.inventory, "wood_berry")).toBe(0);
  });
});

describe("add_monster action", () => {
  beforeEach(() => {
    session.player.monsters = [];
    session.kennels.Kennel.monsters = [];
  });

  it("adds a monster to the party", () => {
    triggerEvent({
      id: 120,
      name: "Add monster",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_monster", args: ["rockitten", "5"] }],
      ...inZone(),
    });
    expect(session.player.monsters).toHaveLength(1);
    expect(session.player.monsters[0].slug).toBe("rockitten");
    expect(session.player.monsters[0].level).toBe(5);
    expect(getStatus(session.monsterRegistry, "rockitten")).toBe("caught");
  });

  it("sends to storage when party is full", () => {
    for (let i = 0; i < 6; i++) {
      session.player.monsters.push(Monster.spawn("rockitten", 3));
    }
    triggerEvent({
      id: 121,
      name: "Add overflow",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "add_monster", args: ["rockitten", "10"] }],
      ...inZone(),
    });
    expect(session.player.monsters).toHaveLength(6);
    expect(session.kennels.Kennel.monsters).toMatchObject([{ slug: "rockitten", level: 10 }]);
  });
});

describe("boxes for monsters", () => {
  const run = (type: string, ...args: string[]) =>
    createAction(type, ["player", ...args]).start(makeCtx());
  const is = (type: string, ...args: string[]) =>
    createCondition(type, ["player", ...args]).test(makeCtx(), {} as EventDef);

  beforeEach(() => {
    session.kennels = { Kennel: { monsters: [], visible: true } };
  });

  it("makes, shows and hides a box", () => {
    const facts = () => ["exist", "visible", "hidden"].map((fact) => is("kennel", "ward", fact));
    expect(facts()).toEqual([false, false, false]);
    run("set_kennel_visible", "ward", "true"); // ignored
    expect(facts()).toEqual([false, false, false]);
    run("create_kennel", "ward", "true");
    expect(facts()).toEqual([true, false, true]);
    run("create_kennel", "ward"); // It is there already, so it stays hidden.
    expect(facts()).toEqual([true, false, true]);
    run("set_kennel_visible", "ward", "true");
    expect(facts()).toEqual([true, true, false]);
    run("set_kennel_visible", "ward");
    expect(facts()).toEqual([true, false, true]);
  });

  it("cannot hide the shelter", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    run("set_kennel_visible", "Kennel", "false");
    expect(is("kennel", "Kennel", "visible")).toBe(true);
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it("counts the monsters in a box", () => {
    expect(is("has_kennel", "Kennel", "less_than", "1")).toBe(true);
    storeMonster(session.kennels, Monster.spawn("nut", 2));
    expect(is("has_kennel", "Kennel", "less_than", "1")).toBe(false);
    expect(is("has_kennel", "Kennel", "greater_or_equal", "1")).toBe(true);
    expect(() => is("has_kennel", "ward", "less_than", "1")).toThrow("ward");
  });

  it("always has room, and no box holds more than 30", () => {
    const given = Array.from({ length: 65 }, () => Monster.spawn("nut", 2));
    for (const monster of given) storeMonster(session.kennels, monster);
    const counts = Object.entries(session.kennels).map(([name, k]) => [name, k.monsters.length]);
    expect(counts).toEqual([
      ["Kennel_1", 30],
      ["Kennel_2", 30],
      ["Kennel", 5],
    ]);
    expect(Object.values(session.kennels).flatMap((k) => k.monsters)).toEqual(given);
  });
});

describe("remove_monster action", () => {
  beforeEach(() => {
    session.player.monsters = [];
  });

  it("removes the monster whose id is in the variable", () => {
    session.player.monsters = [Monster.spawn("rockitten", 5), Monster.spawn("rockitten", 3)];
    triggerEvent({
      id: 130,
      name: "Remove by slot",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [
        { type: "get_party_monster", args: [] },
        { type: "remove_monster", args: ["iid_slot_0"] },
      ],
      ...inZone(),
    });
    expect(session.player.monsters).toHaveLength(1);
    expect(session.player.monsters[0].level).toBe(3);
  });
});

describe("monsterInVariable", () => {
  it("finds a monster in the party, the shelter and a hidden box", () => {
    const [inParty, stored, hidden, gone] = ["nut", "agnite", "nut", "nut"].map((slug) =>
      Monster.spawn(slug, 5),
    );
    session.player.monsters = [inParty];
    session.kennels = {
      Kennel: { monsters: [stored], visible: true },
      quarantine: { monsters: [hidden], visible: false },
    };
    const found = [inParty, stored, hidden, gone].map(({ id }) => {
      gameVariables.set("my_monster", id);
      return monsterInVariable(makeCtx(), "my_monster");
    });
    expect(found).toEqual([inParty, stored, hidden, undefined]);
  });
});

describe("add_tech action", () => {
  const known = (monster: Monster) => monster.techniques.map(({ slug }) => slug);
  const run = (...actions: [string, ...string[]][]) =>
    triggerEvent({
      id: 135,
      name: "Teach",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: actions.map(([type, ...args]) => ({ type, args })),
      ...inZone(),
    });

  beforeEach(() => {
    session.player.monsters = [Monster.spawn("rockitten", 5)];
    session.npcParties.clear();
  });

  it("teaches a trainer's monster by the slot that get_party_monster stores", () => {
    run(
      ["add_monster", "cardiwing", "20", "spyder_dojo_iroh"],
      ["add_monster", "flounce", "20", "spyder_dojo_iroh"],
      ["get_party_monster", "spyder_dojo_iroh"],
      ["add_tech", "iid_slot_1", "lightning_spheres"],
      ["add_tech", "iid_slot_1", "lightning_spheres"],
    );
    const [first, second] = session.npcParties.get("spyder_dojo_iroh")!;
    const own = known(Monster.spawn("flounce", 20));
    expect(known(second)).toEqual([...own, "lightningSpheres"]);
    expect(known(first)).toEqual(known(Monster.spawn("cardiwing", 20)));
    expect(known(session.player.monsters[0])).toEqual(known(Monster.spawn("rockitten", 5)));
  });

  it("changes power, potency and accuracy for that monster only", () => {
    run(["get_party_monster"], ["add_tech", "iid_slot_0", "peregrine", "2.5", "", "0.4"]);
    const [taught] = session.player.monsters[0].techniques.slice(-1);
    expect(taught).toMatchObject({ slug: "peregrine", accuracy: 0.4 });
    expect(taught.effects).toContainEqual({ kind: "damage", power: 2.5 });
    expect(TECHNIQUES.peregrine.effects).not.toContainEqual({ kind: "damage", power: 2.5 });
  });

  it.each([
    ["a variable without a monster", ["nobody", "peregrine"]],
    ["an id from another page load", ["old_id", "peregrine"]],
    ["a technique that we lack", ["iid_slot_0", "no_such_technique"]],
    ["a power above 3", ["iid_slot_0", "peregrine", "3.1"]],
    ["an accuracy above 1", ["iid_slot_0", "peregrine", "", "", "1.1"]],
  ])("does nothing for %s, and the event goes on", (_, args) => {
    gameVariables.set("old_id", "mon-1");
    gameVariables.set("went_on", "no");
    run(["get_party_monster"], ["add_tech", ...args], ["set_variable", "went_on:yes"]);
    expect(known(session.player.monsters[0])).toEqual(known(Monster.spawn("rockitten", 5)));
    expect(gameVariables.get("went_on")).toBe("yes");
  });
});

describe("rename_player action", () => {
  beforeEach(() => {
    session.player.name = "Player";
  });

  it("sets the player name", () => {
    triggerEvent({
      id: 140,
      name: "Rename",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "rename_player", args: ["Luna"] }],
      ...inZone(),
    });
    expect(session.player.name).toBe("Luna");
  });

  it("handles two-arg syntax (target, name)", () => {
    triggerEvent({
      id: 141,
      name: "Rename two-arg",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [{ type: "rename_player", args: ["player", "Sparky"] }],
      ...inZone(),
    });
    expect(session.player.name).toBe("Sparky");
  });
});

describe("char_position action", () => {
  it("teleports NPC to exact tile coordinates", () => {
    const sprite = {
      x: 0,
      y: 0,
      setFrame: vi.fn(),
    } as unknown as Phaser.GameObjects.Sprite;
    const npcs = new Map<string, NpcState>();
    npcs.set("guard", { slug: "guard", tileX: 0, tileY: 0, facing: "down", sprite });

    triggerEvent(
      {
        id: 150,
        name: "Position",
        conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
        actions: [{ type: "char_position", args: ["guard", "5", "10"] }],
        ...inZone(),
      },
      { npcs },
    );

    const npc = npcs.get("guard")!;
    expect(npc.tileX).toBe(5);
    expect(npc.tileY).toBe(10);
    expect(npc.sprite.x).toBe(5 * 16 + 8);
    expect(npc.sprite.y).toBe(10 * 16);
  });
});

describe("char_stop action", () => {
  it("ends the walk of a character", () => {
    const sprite = {} as Phaser.GameObjects.Sprite;
    const walk = { type: "to", goal: { x: 9, y: 9 } } as const;
    const dante: NpcState = { slug: "dante", tileX: 5, tileY: 5, facing: "left", walk, sprite };

    triggerEvent(
      {
        id: 160,
        name: "Stop",
        conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
        actions: [{ type: "char_stop", args: ["dante"] }],
        ...inZone(),
      },
      { npcs: new Map([["dante", dante]]) },
    );

    expect(dante.walk).toBeUndefined();
  });
});

describe("play_sound action", () => {
  it("completes immediately (stub)", () => {
    const event: EventDef = {
      id: 170,
      name: "Sound",
      conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
      actions: [
        { type: "play_sound", args: ["sfx_click"] },
        { type: "set_variable", args: ["sound_done:yes"] },
      ],
      ...inZone(),
    };
    triggerEvent(event);
    expect(gameVariables.get("sound_done")).toBe("yes");
    gameVariables.remove("sound_done");
  });
});

describe("open_journal action", () => {
  it("launches MonsterInfoScene and, as upstream, leaves the journal alone", () => {
    const scene = stubSceneWithUI();
    const launchSpy = (scene as unknown as { scene: { launch: ReturnType<typeof vi.fn> } }).scene
      .launch;

    triggerEvent(
      {
        id: 190,
        name: "Open journal",
        conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
        actions: [{ type: "open_journal", args: ["dollfin"] }],
        ...inZone(),
      },
      { scene },
    );

    expect(launchSpy).toHaveBeenCalledWith("MonsterInfoScene", { slug: "dollfin" });
    expect(session.monsterRegistry.seen.has("dollfin")).toBe(false);
  });

  it("stays blocking while MonsterInfoScene is active and completes when it closes", () => {
    const scene = stubSceneWithUI();
    const sceneNs = (
      scene as unknown as {
        scene: { launch: ReturnType<typeof vi.fn>; isActive: ReturnType<typeof vi.fn> };
      }
    ).scene;

    // First two ticks: modal still up → engine should still be blocking.
    sceneNs.isActive.mockReturnValue(true);
    const engine = new EventEngine([
      {
        id: 191,
        name: "Open journal blocking",
        conditions: [{ operator: "is", type: "char_at", args: ["player"] }],
        actions: [{ type: "open_journal", args: ["dollfin"] }],
        ...inZone(),
      },
    ]);
    engine.update(makeCtx({ scene }), 0.016);
    expect(engine.blocking).toBe(true);
    engine.update(makeCtx({ scene }), 0.016);
    expect(engine.blocking).toBe(true);

    // Scene closes → next tick the action flips done and the event finishes.
    sceneNs.isActive.mockReturnValue(false);
    engine.update(makeCtx({ scene }), 0.016);
    expect(engine.blocking).toBe(false);
  });
});

// --- Conditions ---

describe("party_size condition", () => {
  beforeEach(() => {
    session.player.monsters = [Monster.spawn("rockitten", 5)];
    gameVariables.remove("result");
  });

  it("equals matches exact size", () => {
    triggerEvent({
      id: 200,
      name: "Size equals",
      conditions: [{ operator: "is", type: "party_size", args: ["player", "equals", "1"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("greater_than checks correctly", () => {
    triggerEvent({
      id: 201,
      name: "Size gt",
      conditions: [{ operator: "is", type: "party_size", args: ["player", "greater_than", "0"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("less_than rejects when not met", () => {
    triggerEvent({
      id: 202,
      name: "Size lt",
      conditions: [{ operator: "is", type: "party_size", args: ["player", "less_than", "1"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });
});

describe("has_item condition", () => {
  beforeEach(() => {
    session.player.inventory = createInventory();
    gameVariables.remove("result");
  });

  it("returns true when player has the item", () => {
    addItem(session.player.inventory, "potion", 3);
    triggerEvent({
      id: 210,
      name: "Has item",
      conditions: [{ operator: "is", type: "has_item", args: ["player", "potion"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("returns false when player lacks the item", () => {
    triggerEvent({
      id: 211,
      name: "No item",
      conditions: [{ operator: "is", type: "has_item", args: ["player", "potion"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });

  it.each([
    { args: ["player", "potion", "equals", "3"], met: true },
    { args: ["player", "potion", "less_than", "3"], met: false },
    { args: ["player", "potion", "greater_or_equal", "2"], met: true },
    // An item that is not there never matches, as upstream.
    { args: ["player", "revive", "less_than", "3"], met: false },
    { args: ["spyder_billie", "potion"], met: false },
  ])("has_item $args with 3 potions is $met", ({ args, met }) => {
    addItem(session.player.inventory, "potion", 3);
    triggerEvent({
      id: 212,
      name: "Compare",
      conditions: [{ operator: "is", type: "has_item", args }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(met);
  });
});

describe("has_monster condition", () => {
  beforeEach(() => {
    session.player.monsters = [Monster.spawn("rockitten", 5)];
    gameVariables.remove("result");
  });

  it("returns true when party contains the species", () => {
    triggerEvent({
      id: 220,
      name: "Has monster",
      conditions: [{ operator: "is", type: "has_monster", args: ["player", "rockitten"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("returns false when species is absent", () => {
    triggerEvent({
      id: 221,
      name: "No monster",
      conditions: [{ operator: "is", type: "has_monster", args: ["player", "dollfin"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });
});

describe("char_facing condition", () => {
  beforeEach(() => gameVariables.remove("result"));

  it("matches player facing direction", () => {
    // triggerEvent sets player facing to "down"
    triggerEvent({
      id: 230,
      name: "Facing down",
      conditions: [{ operator: "is", type: "char_facing", args: ["player", "down"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("rejects wrong direction", () => {
    // triggerEvent sets player facing to "down", so "up" should not match
    triggerEvent({
      id: 231,
      name: "Not facing up",
      conditions: [{ operator: "is", type: "char_facing", args: ["player", "up"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });
});

describe("check_char_parameter condition", () => {
  beforeEach(() => {
    session.player.name = "Luna";
    session.player.gender = "female";
    gameVariables.remove("result");
  });

  it("matches player name", () => {
    triggerEvent({
      id: 240,
      name: "Check name",
      conditions: [
        { operator: "is", type: "check_char_parameter", args: ["player", "name", "Luna"] },
      ],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("matches player gender", () => {
    triggerEvent({
      id: 241,
      name: "Check gender",
      conditions: [
        { operator: "is", type: "check_char_parameter", args: ["player", "gender", "female"] },
      ],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });
});

describe("char_defeated condition", () => {
  beforeEach(() => {
    session.player.monsters = [];
    gameVariables.remove("result");
  });

  it("returns true when all party monsters are fainted", () => {
    const m = Monster.spawn("rockitten", 5);
    m.currentHp = 0;
    session.player.monsters = [m];

    triggerEvent({
      id: 260,
      name: "Defeated",
      conditions: [{ operator: "is", type: "char_defeated", args: ["player"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });

  it("returns false when some monsters are alive", () => {
    session.player.monsters = [Monster.spawn("rockitten", 5)];

    triggerEvent({
      id: 261,
      name: "Not defeated",
      conditions: [{ operator: "is", type: "char_defeated", args: ["player"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });

  it("returns false when party is empty", () => {
    triggerEvent({
      id: 262,
      name: "Empty party",
      conditions: [{ operator: "is", type: "char_defeated", args: ["player"] }],
      actions: [{ type: "set_variable", args: ["result:yes"] }],
    });
    expect(gameVariables.has("result")).toBe(false);
  });
});

describe("current_state condition", () => {
  beforeEach(() => gameVariables.remove("result"));

  it("matches scene key mapped to state name", () => {
    const scene = stubSceneWithUI();
    triggerEvent(
      {
        id: 270,
        name: "World state",
        conditions: [{ operator: "is", type: "current_state", args: ["WorldState"] }],
        actions: [{ type: "set_variable", args: ["result:yes"] }],
      },
      { scene },
    );
    expect(gameVariables.get("result")).toBe("yes");
    gameVariables.remove("result");
  });
});

describe("play_map_animation action", () => {
  it("shows two pictures of leaves on the player's tile, one after the other, and then nothing", () => {
    const sprite = {
      setOrigin: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      setTexture: vi.fn(),
      destroy: vi.fn(),
    };
    const calls: { ms: number; run: () => void }[] = [];
    const context = { fillRect: vi.fn(), fillStyle: "" };
    const scene = {
      add: { sprite: vi.fn(() => sprite) },
      textures: { exists: () => false, createCanvas: () => ({ context, refresh: vi.fn() }) },
      time: { delayedCall: (ms: number, run: () => void) => calls.push({ ms, run }) },
    };
    const action = createAction("play_map_animation", ["grass", "0.1", "noloop", "player"]);
    action.start(makeCtx({ scene: scene as unknown as Phaser.Scene }));

    expect(action.done).toBe(true);
    const [x, y, first] = scene.add.sprite.mock.calls[0] as unknown as [number, number, string];
    expect([x, Math.round(y)]).toEqual([20 * 16, 19 * 16]);
    expect(calls.map(({ ms }) => ms)).toEqual([100, 200]);
    calls[0].run();
    expect(sprite.setTexture.mock.calls[0][0]).not.toBe(first);
    expect(sprite.destroy).not.toHaveBeenCalled();
    calls[1].run();
    expect(sprite.destroy).toHaveBeenCalledOnce();
  });
});
