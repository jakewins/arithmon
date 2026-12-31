import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromTiled, loadEventsFromYaml, type TiledObject } from "../game/event/loader";
import { createAction, createCondition, registerAction } from "../game/event/registry";
import type { Direction, EventAction, EventContext, EventDef, NpcState } from "../game/event/types";
import { TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";
import { session } from "../game/session";
import { buildCollision } from "../game/world/collision";
import type { Walker } from "../game/world/walker";

// The rules here were observed upstream: baseline/mechanic/event-order and battle-results.

const variables = session.player.gameVariables;
const DT = 1 / 60;

/** Stands in for a dialog: a screen that one key press closes. */
class TestDialog implements EventAction {
  type = "test_dialog";
  screen = "DialogState";
  done = false;
  constructor(private text: string) {}
  start(): void {
    openTexts.push(this.text);
  }
  update(ctx: EventContext): void {
    if (ctx.interactPressed) this.done = true;
  }
  cleanup(): void {
    openTexts.splice(openTexts.indexOf(this.text), 1);
  }
}
let openTexts: string[] = [];
registerAction("test_dialog", ([text]) => new TestDialog(text));

/** Stands in for a choice menu: one press answers yes. */
registerAction("test_answer", () => ({
  type: "test_answer",
  screen: "ChoiceState",
  done: false,
  start() {},
  update(ctx) {
    if (!ctx.interactPressed) return;
    ctx.variables.set("sure", "yes");
    this.done = true;
  },
  cleanup() {},
}));

/** Adds 1 to a variable. */
registerAction("test_count", ([name]) => ({
  type: "test_count",
  done: false,
  start(ctx) {
    ctx.variables.set(name, String(count(name) + 1));
    this.done = true;
  },
  update() {},
  cleanup() {},
}));

/** The map scene as the engine sees it: what a frame needs, and what lives until a map change. */
class TestMap {
  readonly controls: EventContext["controls"] = { locked: false };
  readonly npcs = new Map<string, NpcState>();
  readonly player: Walker = { tileX: 5, tileY: 5, facing: "up" };
  walkKey?: Direction;
  readonly engine: EventEngine;

  constructor(
    yaml: string,
    private files: Record<string, string> = {},
  ) {
    this.engine = new EventEngine(loadEventsFromYaml(yaml));
  }

  frames(count: number, press = false): void {
    for (let i = 0; i < count; i++) this.engine.update(this.context(press), DT);
  }

  /** An arrow key turns the player after the events of the frame. */
  turn(facing: Direction): void {
    this.player.facing = facing;
    this.engine.onTurn(this.context(false));
  }

  private context(interactPressed: boolean): EventContext {
    const cache = { text: { get: (key: string) => this.files[key] } };
    return {
      scene: { cache } as unknown as Phaser.Scene,
      session,
      player: this.player,
      variables,
      interactPressed,
      playerMoved: false,
      walkKey: this.walkKey,
      collision: buildCollision({ width: 9, height: 9, tilewidth: 16, tilesets: [], layers: [] }),
      npcs: this.npcs,
      controls: this.controls,
      addEvents: (events) => this.engine.mergeEvents(events),
    };
  }

  press(): void {
    this.frames(1, true);
  }
}

function count(name: string): number {
  return Number(variables.get(name) ?? 0);
}

function reset(): void {
  for (const key of Object.keys(variables.toRecord())) variables.remove(key);
  openTexts = [];
  session.battleResults = [];
}

beforeEach(reset);
afterEach(reset);

describe("event loop", () => {
  it("starts events side by side, from the state at the start of the frame", () => {
    const map = new TestMap(`
events:
  A: { conditions: [not variable_set a:yes], actions: ["set_variable a:yes", wait 1, "set_variable a_end:yes"] }
  B: { conditions: [not variable_set b:yes], actions: ["set_variable b:yes"] }
  Sees A: { conditions: [is variable_set a:yes], actions: ["set_variable seen:yes"] }
  Never: { actions: ["set_variable never:yes"] }
`);
    map.frames(1);
    expect(variables.toRecord()).toEqual({ a: "yes", b: "yes" });
    map.frames(1);
    expect(variables.get("seen")).toBe("yes");
    map.frames(60);
    expect(variables.get("a_end")).toBe("yes");
    expect(variables.has("never")).toBe(false);
  });

  it("starts an event again when it ended, and never twice at once", () => {
    const map = new TestMap(`
events:
  Every frame: { conditions: [not variable_set stop], actions: [test_count ticks] }
  Slow: { conditions: [not variable_set stop], actions: ["test_count starts", wait 0.5] }
`);
    map.frames(120);
    expect(count("ticks")).toBe(120);
    expect(count("starts")).toBe(4);
  });

  it.each<[Direction, Direction]>([
    ["up", "left"],
    ["right", "up"],
    ["down", "right"],
    ["left", "down"],
  ])("sees a turn %s before the player can take a step", (dir, before) => {
    const map = new TestMap(`
events:
  Door: { x: 5, y: 5, conditions: [is char_at player, "is char_facing player,${dir}"], actions: ["test_count doors", lock_controls] }
  Elsewhere: { x: 5, y: 4, conditions: [is char_at player, "is char_facing player,${dir}"], actions: [test_count elsewhere] }
  Always: { conditions: [not variable_set stop], actions: [test_count ticks] }
`);
    map.player.facing = before;
    map.frames(1);
    map.turn(dir);
    expect(count("doors")).toBe(1);
    expect(map.controls.locked).toBe(true);
    map.frames(1);
    expect(count("elsewhere")).toBe(0);
    expect(count("ticks")).toBe(2);
  });

  it("goes on with other events while a dialog is open, and gives the press to one of them", () => {
    const map = new TestMap(`
events:
  Talk: { conditions: [is button_pressed INTERACT], actions: ["test_count talks", test_dialog one, test_dialog two] }
  Always: { conditions: [not variable_set stop], actions: [test_count ticks] }
`);
    map.press();
    expect(openTexts).toEqual(["one"]);
    expect(map.engine.blocking).toBe(true);
    map.frames(10);
    expect(count("ticks")).toBe(11);
    map.press();
    expect(openTexts).toEqual(["two"]);
    map.press();
    expect(openTexts).toEqual([]);
    map.frames(10);
    expect(count("talks")).toBe(1);
    expect(map.engine.blocking).toBe(false);
    map.press();
    expect(count("talks")).toBe(2);
  });

  it("goes on after a walk of the player that is cut short, but not while an arrow key is down", () => {
    const map = new TestMap(`
events:
  Walk: { conditions: [not variable_set there:yes], actions: ["pathfind player,5,1", "set_variable there:yes"] }
`);
    map.frames(1);
    expect(map.player.walk).toEqual({ type: "to", goal: { x: 5, y: 1 } });
    expect(map.engine.blocking).toBe(false);
    map.player.walk = map.player.step = undefined;
    map.walkKey = "left";
    map.frames(5);
    expect(variables.has("there")).toBe(false);
    map.walkKey = undefined;
    map.frames(1);
    expect(variables.get("there")).toBe("yes");
  });

  it("closes the top one of two dialogs, and goes on when both are closed", () => {
    const map = new TestMap(`
events:
  First: { conditions: [not variable_set first], actions: [test_dialog first, "set_variable first:done"] }
  Second: { conditions: [not variable_set second], actions: [test_dialog second, "set_variable second:done"] }
`);
    map.frames(1);
    expect(openTexts).toEqual(["first", "second"]);
    map.press();
    map.frames(5);
    expect(openTexts).toEqual(["first"]);
    expect(variables.toRecord()).toEqual({});
    map.press();
    map.frames(1);
    expect(variables.toRecord()).toEqual({ first: "done", second: "done" });
    expect(openTexts).toEqual([]);
  });

  it("asks once when the answer starts an event that ends the question", () => {
    variables.set("phase", "next");
    const map = new TestMap(`
events:
  Ask: { conditions: [is variable_set phase:next], actions: [test_count asked, test_answer] }
  Answer: { conditions: [is variable_set sure:yes], actions: ["set_variable phase:done"] }
`);
    map.frames(3);
    map.press();
    map.frames(3);
    expect(count("asked")).toBe(1);
    expect(variables.get("phase")).toBe("done");
  });

  // Upstream starts both. Then a text lies below the lock, and the game is stuck.
  it("starts only the trainer who comes up when the player also talks to them on that frame", () => {
    const map = new TestMap(`
events:
  Talk: { conditions: [is button_pressed INTERACT, not variable_set seen], actions: [test_dialog talk, test_count battles] }
  Sight: { conditions: [not variable_set seen], actions: ["set_variable seen:yes", lock_controls, test_dialog sight, unlock_controls, test_count battles] }
`);
    map.press();
    expect(openTexts).toEqual(["sight"]);
    map.press();
    map.frames(2);
    expect(openTexts).toEqual([]);
    expect(map.controls.locked).toBe(false);
    expect(count("battles")).toBe(1);
  });

  // A save can load in front of a trainer. The list of techniques would lie on the battle, which takes the keys.
  it("asks which technique to forget only after a trainer who comes up", () => {
    const nut = Monster.spawn("nut", 10);
    nut.techniques = Object.values(TECHNIQUES).slice(0, 5);
    session.player.monsters = [nut];
    const map = new TestMap(`
events:
  Sight: { conditions: [not variable_set seen], actions: ["set_variable seen:yes", lock_controls, wait 1, unlock_controls, test_dialog sight] }
  Ask: { conditions: [is check_max_tech player], actions: [test_dialog ask] }
`);
    map.frames(5);
    expect(openTexts).toEqual([]);
    map.frames(200);
    session.player.monsters = [];
    expect(openTexts[0]).toBe("sight");
  });

  it("counts locks, and hides key presses from events and dialogs below a lock", () => {
    const map = new TestMap(`
events:
  Dialog: { conditions: [not variable_set told], actions: [test_dialog below, "set_variable told:yes"] }
  Lock 1: { conditions: [not variable_set one], actions: [lock_controls, "set_variable one:yes", wait 1, unlock_controls] }
  Lock 2: { conditions: [not variable_set two], actions: [lock_controls, "set_variable two:yes", wait 2, unlock_controls] }
  Press: { conditions: [is button_pressed INTERACT], actions: ["test_count presses"] }
  Unlock: { conditions: [is variable_set spare], actions: [unlock_controls, clear_variable spare] }
`);
    map.frames(1);
    expect(map.controls.locked).toBe(true);
    map.press();
    expect(openTexts).toEqual(["below"]);
    map.frames(70);
    expect(map.controls.locked).toBe(true);
    map.frames(60);
    expect(map.controls.locked).toBe(false);
    expect(count("presses")).toBe(0);
    map.press();
    map.press();
    expect(openTexts).toEqual([]);
    expect(count("presses")).toBe(1);
    variables.set("spare", "yes");
    map.frames(3);
    expect(map.controls.locked).toBe(false);
  });

  it("leaves the arrow keys to the player while an event only waits", () => {
    const map = new TestMap(`
events:
  Wait: { conditions: [not variable_set stop], actions: [wait 1] }
`);
    map.frames(1);
    expect(map.engine.blocking).toBe(false);
  });

  it("finishes the event's quick actions during the fade, and takes the first of two doors", () => {
    const map = new TestMap(`
events:
  Door:
    conditions: [not variable_set gone]
    actions:
      - transition_teleport player,spyder_bedroom.tmx,5,5,0.3
      - char_face player,left
      - set_variable gone:yes
  Other door:
    conditions: [not variable_set gone]
    actions: ["transition_teleport player,spyder_downstairs.tmx,1,1,0.3"]
`);
    map.frames(3);
    expect(variables.get("gone")).toBe("yes");
    expect(map.player.facing).toBe("up");
    expect(map.controls.pendingTeleport).toMatchObject({
      mapKey: "spyder_bedroom",
      facing: "left",
    });
  });

  it("knows which screen is on top", () => {
    const map = new TestMap(`
events:
  Talk: { conditions: [not variable_set told], actions: [test_dialog hello, "set_variable told:yes"] }
  In dialog: { conditions: ["is current_state ChoiceState:DialogState"], actions: ["set_variable saw_dialog:yes"] }
`);
    map.frames(2);
    expect(variables.get("saw_dialog")).toBe("yes");
  });
});

describe("load_yaml and init", () => {
  const center = `
events:
  Create Nurse:
    conditions: [not variable_set created]
    actions: ["set_variable created:yes", load_yaml bill]
`;
  const files = {
    "events-bill": `
events:
  Bill: { conditions: [is button_pressed INTERACT], actions: ["test_count bills"] }
  Once: { type: init, conditions: [is variable_set ready], actions: ["test_count inits"] }
`,
  };

  it("adds the file's events once on each visit, and runs an init event once", () => {
    for (const visit of [1, 2]) {
      variables.remove("created");
      variables.remove("ready");
      const map = new TestMap(center, files);
      map.frames(5);
      map.press();
      expect(count("bills")).toBe(visit);
      expect(count("inits")).toBe(visit - 1);
      variables.set("ready", "yes");
      map.frames(10);
      expect(count("inits")).toBe(visit);
    }
  });

  it("reads events that a map file holds itself", () => {
    const objects: TiledObject[] = [
      {
        name: "Talk",
        type: "event",
        x: 32,
        y: 48,
        width: 16,
        height: 32,
        properties: [
          { name: "act10", value: "wait 1" },
          { name: "act2", value: "set_variable a:b" },
          { name: "behav1", value: "talk greeter" },
          { name: "cond1", value: "not variable_set a:b" },
        ],
      },
      { name: "Music", type: "init", x: 0, y: 0, width: 16, height: 16 },
      { name: "Wall", type: "collision", x: 0, y: 0, width: 16, height: 16 },
    ];
    const [talk, music, ...rest] = loadEventsFromTiled(objects, 16);
    const [same] = loadEventsFromYaml(`
events:
  Talk:
    x: 2
    y: 3
    width: 1
    height: 2
    behav: [talk greeter]
    conditions: [not variable_set a:b]
    actions: ["set_variable a:b", wait 1]
`);
    expect(talk).toEqual(same);
    expect(music.type).toBe("init");
    expect(rest).toEqual([]);
  });
});

describe("names that we do not know", () => {
  it("stops the event at the action, and logs it once with map and event", () => {
    const logged: string[] = [];
    const original = console.error;
    console.error = (message: string) => logged.push(message);
    try {
      const map = new TestMap(`
events:
  Bad action: { conditions: [not variable_set stop], actions: ["set_variable before:yes", remove_noc p_one, "set_variable after:yes"] }
  Bad condition: { conditions: [is no_such_thing player], actions: ["set_variable is:yes"] }
  Bad not: { conditions: [not no_such_thing player], actions: ["set_variable not:yes"] }
  Good: { conditions: [not variable_set good], actions: ["set_variable good:yes"] }
`);
      session.mapKey = "test_map";
      map.frames(5);
    } finally {
      console.error = original;
    }
    expect(variables.toRecord()).toEqual({ before: "yes", good: "yes" });
    expect(logged).toHaveLength(3);
    expect(logged.find((m) => m.includes("remove_noc"))).toContain(
      'Event "Bad action" on map "test_map"',
    );
  });

  it("are not in any of our events files", () => {
    const unknown = ourEvents().flatMap(({ file, event }) => [
      ...event.conditions.flatMap((c) => unknownName(file, event.name, createCondition, c)),
      ...event.actions.flatMap((a) => unknownName(file, event.name, createAction, a)),
    ]);
    // To add a file from upstream with a name that a later story brings, list the name here.
    expect(unknown).toEqual([]);
  });
});

function ourEvents(): { file: string; event: EventDef }[] {
  const dir = join(__dirname, "../../public/assets/events");
  return readdirSync(dir).flatMap((file) =>
    loadEventsFromYaml(readFileSync(join(dir, file), "utf-8")).map((event) => ({ file, event })),
  );
}

// A player who walks out during a wait drops the rest of the event. Upstream's nurse heals first.
it("heals before anything the player can walk away from", () => {
  const late = ourEvents().filter(({ event }) => {
    const actions = event.actions.map((a) => a.type);
    const wait = actions.findIndex((type) => type === "wait" || type === "screen_transition");
    const isLocked = actions.slice(0, wait).includes("lock_controls");
    return wait >= 0 && !isLocked && actions.indexOf("set_monster_health", wait) >= 0;
  });
  // The lock is still on from "First Fight - Start".
  expect(late.map(({ event }) => event.name)).toEqual(["First Fight - Win", "First Fight - Lose"]);
});

function unknownName(
  file: string,
  event: string,
  create: (type: string, args: string[]) => unknown,
  { type, args }: { type: string; args: string[] },
): string[] {
  try {
    create(type, args);
    return [];
  } catch (error) {
    return [`${file}, ${event}: ${error}`];
  }
}

describe("battle results", () => {
  const holds = (line: string) => {
    variables.remove("held");
    const map = new TestMap(
      `events: { Ask: { conditions: ["${line}"], actions: ["set_variable held:yes"] } }`,
    );
    map.frames(1);
    return variables.has("held");
  };

  it("keeps a win after a later loss, and counts", () => {
    session.battleResults = [
      { opponent: "graf", outcome: "won" },
      { opponent: "graf", outcome: "lost" },
    ];
    expect(holds("is battle_outcome player,won,graf")).toBe(true);
    expect(holds("is battle_outcome player,lost,graf")).toBe(true);
    expect(holds("is battle_outcome player,graf,won")).toBe(true); // Our own older files.
    expect(holds("is battle_outcome player,draw,graf")).toBe(false);
    expect(holds("is battle_outcome player,won,marion")).toBe(false);
    expect(holds("is battle_outcome_count player,won,graf,1")).toBe(true);
    expect(holds("not battle_outcome_count player,won,graf,2")).toBe(true);
    session.battleResults.push({ opponent: "graf", outcome: "won" });
    expect(holds("is battle_outcome_count player,won,graf,2")).toBe(true);
  });
});
