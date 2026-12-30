import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { EventAction, EventContext } from "../game/event/types";
import { mustWhiteOut, whiteOut } from "../game/event/whiteout";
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

/** Run an event as the map scene does. Returns the frame of the whiteout, if one came. */
function run(actions: string[], frames = 30): number | undefined {
  const engine = new EventEngine(
    loadEventsFromYaml(
      `events:\n  A: { conditions: [not variable_set a:yes], actions: ${JSON.stringify(["set_variable a:yes", ...actions])} }`,
    ),
  );
  const ctx: EventContext = {
    scene: {} as Phaser.Scene,
    session,
    player: { tileX: 1, tileY: 1, facing: "up" },
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
  for (let frame = 0; frame < frames; frame++) {
    if (mustWhiteOut(session, engine)) return frame;
    engine.update(ctx, 1 / 60);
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

describe("mustWhiteOut", () => {
  it("comes before the event goes on, so a lost fight does not count as over (Billie, Route 2)", () => {
    expect(run(["test_lose", "set_variable route2billie:yes"])).toBeDefined();
    expect(variable("route2billie")).toBeUndefined();
  });

  it("comes when the lock ends after the fight (Bjorn)", () => {
    const loss = ["lock_controls", "test_lose", "set_variable after:yes", "wait 0.1"];
    expect(run(loss)).toBeUndefined();
    session.player.gameVariables.remove("a");
    expect(run([...loss, "unlock_controls"])).toBeDefined();
    expect(variable("after")).toBe("yes");
  });

  it("does not come if the event heals the party as it unlocks (Billie's first fight)", () => {
    const story = [
      "lock_controls",
      "test_lose",
      "wait 0.1",
      "unlock_controls",
      "set_monster_health",
    ];
    expect(run([...story, "set_variable end:yes"])).toBeUndefined();
    expect(variable("end")).toBe("yes");
    expect(health()).toEqual(session.player.monsters.map((m) => m.maxHp));
  });

  it("comes without a battle, for example after loading an old save", () => {
    for (const monster of session.player.monsters) monster.currentHp = 0;
    expect(run([])).toBe(0);
  });

  it("waits for an open dialog", () => {
    expect(
      run(["lock_controls", "test_lose", "unlock_controls", "test_open", "set_variable end:yes"]),
    ).toBeUndefined();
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
});

describe("the campaign's events", () => {
  // Under a lock the event goes on after a loss, so what follows the battle must be right for a loss too.
  it("give nothing after a battle under a lock", () => {
    const folder = join(__dirname, "../../public/assets/events");
    const after = readdirSync(folder).flatMap((file) =>
      loadEventsFromYaml(readFileSync(join(folder, file), "utf8")).flatMap(({ name, actions }) => {
        const types = actions.map((action) => action.type);
        const battle = types.indexOf("start_battle");
        const before = types.slice(0, battle);
        const isLocked =
          before.lastIndexOf("lock_controls") > before.lastIndexOf("unlock_controls");
        return battle >= 0 && isLocked ? [[name, types.slice(battle + 1)]] : [];
      }),
    );
    const { "First Fight - Start": firstFight, ...others } = Object.fromEntries(after);
    // Its two variables start "First Fight - Win" or "First Fight - Lose", which test the result.
    expect(firstFight).toEqual(["set_variable", "set_variable"]);
    expect(Object.keys(others)).toHaveLength(6);
    for (const types of Object.values(others)) expect(types).toEqual(["unlock_controls"]);
  });
});

describe("whiteOut", () => {
  it("heals health and statuses, and wakes the player at the last healing place", () => {
    for (const monster of session.player.monsters) monster.currentHp = 0;
    applyStatus(session.player.monsters[0], "poisoned");
    session.faintTeleport = { mapKey: "spyder_healing_center", tileX: 6, tileY: 7 };
    expect(whiteOut(session)).toEqual({ mapKey: "spyder_healing_center", tileX: 6, tileY: 7 });
    expect(health()).toEqual(session.player.monsters.map((m) => m.maxHp));
    expect(session.player.monsters.map((m) => m.status)).toEqual([[], []]);
  });

  it("wakes the player at home if an old save has no healing place", () => {
    session.faintTeleport = undefined;
    expect(whiteOut(session).mapKey).toBe("spyder_bedroom");
  });
});
