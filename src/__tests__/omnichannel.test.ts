import { beforeEach, expect, it } from "vitest";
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
  ["spyder_radiotower", ["hospitalcure", "nurse_spyder"], "spyder_radiotower"],
])("a save in %s with %j goes on in %s", (mapKey, variables, goesOnIn) => {
  variables.forEach(setVariable);
  const saved = { mapKey, tileX: 2, tileY: 12, facing: "up" };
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
