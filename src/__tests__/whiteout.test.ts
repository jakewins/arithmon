import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createAction, createCondition, registerAction } from "../game/event/registry";
import type { EventAction, EventContext, EventDef } from "../game/event/types";
import { WAITING_EVENTS, readyCampaignEvents } from "../game/event/campaignEvents";
import { Monster } from "../game/model/Monster";
import { applyStatus } from "../game/combat/statusHandler";
import { resetSession, session } from "../game/session";

/** Stands in for `start_battle`. As the real one, it ends between two frames, when its scene stops. */
let battle: EventAction | undefined;
registerAction("test_lose", () => {
  battle = {
    type: "test_lose",
    screen: "CombatState",
    done: false,
    start() {},
    update() {},
    cleanup() {},
  };
  return battle;
});

function loseBattle(): void {
  if (!battle) return;
  for (const monster of session.player.monsters) monster.currentHp = 0;
  battle.done = true;
  battle = undefined;
}

/** Stands in for a dialog that stays open. */
registerAction("test_open", () => ({
  type: "test_open",
  screen: "DialogState",
  done: false,
  start() {},
  update() {},
  cleanup() {},
}));

const readEvents = (file: string): EventDef[] =>
  loadEventsFromYaml(readFileSync(join(__dirname, "../../public/assets/events", file), "utf8"));
const campaign = readEvents("spyder.yaml");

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

/** Run an event beside the campaign's own until the player leaves the map. */
function run(actions: string[], ctx = makeContext(), more: EventDef[] = []) {
  const event = `{ conditions: [not variable_set a:yes], actions: ${JSON.stringify(["set_variable a:yes", ...actions])} }`;
  const engine = new EventEngine([
    ...loadEventsFromYaml(`events:\n  A: ${event}`),
    ...more,
    ...readyCampaignEvents(campaign),
  ]);
  for (let frame = 0; frame < 30; frame++) {
    engine.update(ctx, 1 / 60);
    if (ctx.controls.pendingTeleport) {
      // Events go on during the fade.
      for (let more = 0; more < 18; more++) engine.update(ctx, 1 / 60);
      return ctx.controls.pendingTeleport;
    }
    loseBattle();
  }
  return undefined;
}

const variable = (name: string) => session.player.gameVariables.get(name);
const health = () => session.player.monsters.map((m) => m.currentHp);

beforeEach(() => {
  battle = undefined;
  resetSession();
  for (const key of Object.keys(session.player.gameVariables.toRecord())) {
    session.player.gameVariables.remove(key);
  }
  session.locationType = "";
  session.player.monsters = [Monster.spawn("rockitten", 5), Monster.spawn("nut", 5)];
});

const faint = () => {
  for (const monster of session.player.monsters) monster.currentHp = 0;
};
const full = () => session.player.monsters.map((m) => m.maxHp);
const reward = ["set_variable reward:yes", "wait 0.1", "set_variable later:yes"];

describe("a lost battle", () => {
  it("ends its event and takes the player away (Billie, Route 2)", () => {
    expect(run(["test_lose", ...reward])).toMatchObject({ mapKey: "spyder_bedroom" });
    expect(variable("reward")).toBeUndefined();
    expect(variable("later")).toBeUndefined();
  });

  it("does so under a lock too, and frees the controls (Beaverbrook)", () => {
    const ctx = makeContext();
    expect(run(["lock_controls", "test_lose", ...reward, "unlock_controls"], ctx)).toBeDefined();
    expect(variable("reward")).toBeUndefined();
    expect(ctx.controls.locked).toBe(false);
  });

  it("does not let the event start again during the fade", () => {
    expect(run(["clear_variable a", "set_variable b:yes", "test_lose"])).toBeDefined();
    expect(battle).toBeUndefined();
  });

  it("lets the event start again when the player already stands on the stored tile", () => {
    session.faintTeleport = { mapKey: "spyder_cotton_cafe", tileX: 1, tileY: 1 };
    session.mapKey = "spyder_cotton_cafe";
    const battles = vi.fn();
    registerAction("test_count", () => ({
      type: "test_count",
      done: true,
      start: battles,
      update() {},
      cleanup() {},
    }));
    expect(run(["clear_variable a", "test_count", "test_lose"])).toBeUndefined();
    expect(battles.mock.calls.length).toBeGreaterThan(1);
  });

  it("does not come again by itself from an old answer (Confused Guy, a save from before)", () => {
    session.player.gameVariables.set("confusedchoice", "yes");
    const battles = vi.fn();
    const events = readEvents("spyder_cotton_town.yaml")
      .filter(({ name }) => ["Forget Old Answer", "Battle Confused"].includes(name))
      .map((event) => ({
        ...event,
        actions: event.actions
          .filter(({ type }) => type !== "translated_dialog")
          .map((action) =>
            action.type === "start_battle" ? { type: "test_battle", args: [] } : action,
          ),
      }));
    registerAction("test_battle", () => ({
      type: "test_battle",
      done: true,
      start: battles,
      update() {},
      cleanup() {},
    }));
    const ctx = makeContext();
    const engine = new EventEngine(events);
    engine.update(ctx, 1 / 60);
    ctx.npcs.set("spyder_confusedperson", {} as never);
    for (let frame = 0; frame < 5; frame++) engine.update(ctx, 1 / 60);
    expect(battles).not.toHaveBeenCalled();

    session.player.gameVariables.set("confusedchoice", "yes");
    for (let frame = 0; frame < 30; frame++) engine.update(ctx, 1 / 60);
    expect(battles).toHaveBeenCalledOnce();
  });

  it("goes on where the story has a scene for the loser (Billie's first fight)", () => {
    const paperTown = readEvents("spyder_paper_town.yaml");
    const firstFight = paperTown.find((event) => event.name === "First Fight - Start")!;
    const at = firstFight.actions.findIndex((action) => action.type === "start_battle");
    const rest = firstFight.actions.slice(at + 1).map(({ type, args }) => `${type} ${args}`);
    const loseScene = paperTown.filter((event) => event.name === "First Fight - Lose");
    const quick = ["set_monster_health", "unlock_controls", "set_variable"];
    loseScene[0].actions = loseScene[0].actions.filter(({ type }) => quick.includes(type));

    expect(run(["lock_controls", "test_lose", ...rest], makeContext(), loseScene)).toBeUndefined();
    expect(variable("firstfightend")).toBe("no");
    expect(health()).toEqual(full());
  });

  it("ends no event if the party can still fight", () => {
    registerAction("test_win", () => ({
      type: "test_win",
      screen: "CombatState",
      done: true,
      start() {},
      update() {},
      cleanup() {},
    }));
    expect(run(["test_win", ...reward])).toBeUndefined();
    expect(variable("later")).toBe("yes");
  });
});

describe("Teleport Faint", () => {
  it("comes without a battle, for example after loading an old save", () => {
    faint();
    session.faintTeleport = { mapKey: "spyder_cotton_cafe", tileX: 1, tileY: 10 };
    expect(run([])).toEqual({ ...session.faintTeleport, duration: 0.3, facing: "left" });
    // Healing comes on the other map.
    expect(health()).toEqual([0, 0]);
  });

  it("heals health and statuses on the map of the stored place, without going there again", () => {
    faint();
    applyStatus(session.player.monsters[0], "poison");
    session.faintTeleport = { mapKey: "spyder_cotton_cafe", tileX: 1, tileY: 1 };
    session.mapKey = "spyder_cotton_cafe";
    expect(run([])).toBeUndefined();
    expect(health()).toEqual(full());
    expect(session.player.monsters.map((m) => m.status)).toEqual([null, null]);
  });

  it("goes to the stored tile of the same map", () => {
    faint();
    session.faintTeleport = { mapKey: "spyder_cotton_cafe", tileX: 1, tileY: 10 };
    session.mapKey = "spyder_cotton_cafe";
    expect(run([])).toMatchObject({ tileX: 1, tileY: 10 });
    expect(health()).toEqual(full());
  });

  it("waits for an open dialog", () => {
    registerAction("test_faint", () => ({
      type: "test_faint",
      done: true,
      start: faint,
      update() {},
      cleanup() {},
    }));
    expect(run(["lock_controls", "test_faint", "unlock_controls", "test_open"])).toBeUndefined();
  });

  it("does not come with a monster that can fight, without monsters, or in a clinic", () => {
    session.player.monsters[0].currentHp = 0;
    expect(run([])).toBeUndefined();
    session.player.monsters[1].currentHp = 0;
    session.locationType = "clinic";
    expect(run([])).toBeUndefined();
    session.locationType = "";
    session.player.monsters = [];
    expect(run([])).toBeUndefined();
  });

  it.each([undefined, "a_map_we_do_not_have"])("goes home if the stored map is %s", (mapKey) => {
    faint();
    session.faintTeleport = mapKey ? { mapKey, tileX: 1, tileY: 1 } : undefined;
    expect(run([])).toMatchObject({ mapKey: "spyder_bedroom", tileX: 3, tileY: 4 });
  });
});

describe("spyder.yaml", () => {
  it("is upstream's file", () => {
    const upstream = join(__dirname, "../../upstream/mods/tuxemon/maps/spyder.yaml");
    if (!existsSync(upstream)) return;
    const ours = join(__dirname, "../../public/assets/events/spyder.yaml");
    expect(readFileSync(ours, "utf8")).toBe(readFileSync(upstream, "utf8"));
  });

  it("holds back only events that are in it, and we know every name in the others", () => {
    const names = campaign.map((event) => event.name);
    expect(names).toHaveLength(25);
    expect(names).toEqual(expect.arrayContaining(Object.keys(WAITING_EVENTS)));
    for (const { conditions, actions } of readyCampaignEvents(campaign)) {
      for (const { type, args } of conditions)
        expect(() => createCondition(type, args)).not.toThrow();
      for (const { type, args } of actions) expect(() => createAction(type, args)).not.toThrow();
    }
  });

  // From baseline/mechanic/campaign-wide-events, B5 and B6.
  it("counts the missing health while a menu is on top", () => {
    const engine = new EventEngine(readyCampaignEvents(campaign));
    const ctx = makeContext();
    session.player.monsters[0].currentHp -= 7;
    engine.update(ctx, 1 / 60);
    expect(variable("party_lost_hp")).toBeUndefined();
    engine.runUnder(ctx, "WorldMenuState");
    expect(variable("party_lost_hp")).toBe("7");
    session.player.monsters[1].currentHp -= 3;
    engine.runUnder(ctx, "MainCombatMenuState");
    expect(variable("party_lost_hp")).toBe("10");
  });

  // B10.
  it("gives ApexPlayer five strong monsters for one, once", () => {
    session.player.name = "ApexPlayer";
    session.player.monsters.pop();
    run([]);
    const party = session.player.monsters.map((m) => `${m.slug} ${m.level}`);
    expect(party).toEqual(
      ["rockat", "moloch", "arthrobolt", "eaglace", "agnigon"].map((slug) => `${slug} 100`),
    );
    expect(variable("cheat_apex")).toBe("enabled");
  });

  it("hides the kennel for quarantine until the cure", () => {
    run([]);
    expect(session.kennels.quarantine.visible).toBe(false);
    session.player.gameVariables.set("hospitalcure", "yes");
    run([]);
    expect(session.kennels.quarantine.visible).toBe(true);
  });
});

// B8 of baseline/mechanic/campaign-wide-events.
describe("info", () => {
  it.each([
    ["level", "5"],
    ["name", "Rockitten"],
    ["slug", "rockitten"],
    ["current_hp", "60"],
    ["owner_name", "Red"],
  ])("writes %s", (attribute, value) => {
    session.player.name = "Red";
    session.player.monsters[0].currentHp = 60;
    session.player.gameVariables.set("sold", session.player.monsters[0].id);
    run([`info sold,${attribute}`]);
    expect(variable(`info_${attribute}`)).toBe(value);
  });

  it("writes nothing without a monster's id", () => {
    session.player.gameVariables.set("sold", "0");
    run(["info sold,level"]);
    expect(variable("info_level")).toBeUndefined();
  });
});
