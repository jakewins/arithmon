import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session, type BattleOutcome } from "../game/session";
import { leaveClosedParts } from "../game/world/rescue";
import { MemoryStorage } from "./_memoryStorage";

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
});

const setVariable = (name: string) => session.player.gameVariables.set(name, "yes");

it.each([
  ["spyder_omnichannel1", [], "spyder_cotton_town"],
  ["spyder_radiotower", ["nurse_spyder"], "spyder_cotton_town"],
  ["spyder_omnichannel4", ["hospitalcure"], "spyder_omnichannel4"],
  ["spyder_radiotower", ["hospitalcure"], "spyder_omnichannel4"],
])("a save in %s with %j goes on in %s", (mapKey, variables, goesOnIn) => {
  variables.forEach(setVariable);
  const saved = { mapKey, tileX: 2, tileY: 17, facing: "up" };
  expect(leaveClosedParts(saved, session).mapKey).toBe(goesOnIn);
});

it.each<[number, BattleOutcome | undefined, string]>([
  [17, undefined, "spyder_radiotower"],
  [16, undefined, "spyder_omnichannel4"],
  [3, "lost", "spyder_omnichannel4"],
  [3, "won", "spyder_radiotower"],
])("a save on row %i of the tower, last battle %s, goes on in %s", (tileY, outcome, goesOnIn) => {
  ["hospitalcure", "nurse_spyder"].forEach(setVariable);
  if (outcome) session.battleResults = [{ opponent: "spyder_omnichannel_beaverbrook", outcome }];
  const saved = { mapKey: "spyder_radiotower", tileX: 2, tileY, facing: "up" };
  expect(leaveClosedParts(saved, session).mapKey).toBe(goesOnIn);
});

// The first hall set `hospitalcure` when the enforcer threw the player out.
it.each<[BattleOutcome | undefined, string | undefined]>([
  [undefined, undefined],
  ["lost", undefined],
  ["won", "yes"],
])("with Looten %s, a load keeps the cure as: %s", (outcome, cure) => {
  session.player.monsters = [Monster.spawn("nut", 5)];
  setVariable("hospitalcure");
  if (outcome) session.battleResults = [{ opponent: "spyder_greenwash_looten", outcome }];
  saveGame(1, { mapKey: "spyder_cotton_town", tileX: 17, tileY: 10, facing: "down" });
  loadGame(1);
  expect(session.player.gameVariables.get("hospitalcure")).toBe(cure);
});

describe("the radio tower", () => {
  const events = loadEventsFromYaml(
    readFileSync("public/assets/events/spyder_radiotower.yaml", "utf8"),
  );

  /** Plays "Stop!" on row `tileY` with nobody else there. Texts close at once. The battle leaves `health`. */
  function play(tileY: number, health = 1) {
    const nothing = { done: true, start() {}, update() {}, cleanup() {} };
    for (const type of ["translated_dialog", "create_npc"]) {
      registerAction(type, () => ({ ...nothing, type }));
    }
    // As the real one, it ends between two frames.
    const battle = { ...nothing, type: "start_battle", screen: "CombatState", done: false };
    registerAction("start_battle", () => battle);
    const ctx: EventContext = {
      scene: { scene: { key: "OverworldScene" } } as unknown as Phaser.Scene,
      session,
      player: { tileX: 2, tileY, facing: "up" },
      variables: session.player.gameVariables,
      interactPressed: false,
      playerMoved: false,
      npcs: new Map(),
      controls: { locked: false },
    };
    session.player.monsters = [Monster.spawn("nut", 5)];
    const engine = new EventEngine(
      events.filter(({ name, y }) => name.startsWith("Stop!") && y === tileY),
    );
    engine.update(ctx, 1 / 60);
    session.player.monsters[0].currentHp = health;
    battle.done = true;
    for (let frame = 0; frame < 30; frame++) engine.update(ctx, 1 / 60);
    expect(ctx.controls.locked).toBe(false);
  }

  it.each([
    ["won", 1, "yes"],
    ["lost", 0, undefined],
  ])("Beaverbrook %s with health %d left: kernelquest is %s", (_, health, kernelquest) => {
    play(16, health);
    expect(session.player.gameVariables.get("kernelquest")).toBe(kernelquest);
  });

  it("has its announcement to the end when Beaverbrook is gone", () => {
    play(5);
    expect(session.player.gameVariables.get("omnichannelradioannounce")).toBe("yes");
  });
});
