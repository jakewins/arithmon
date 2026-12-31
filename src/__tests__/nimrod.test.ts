import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createCondition } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { resetSession, session, type BattleOutcome } from "../game/session";
import { leaveClosedParts } from "../game/world/rescue";

beforeEach(() => resetSession());

const setVariable = (name: string, value: string) => session.player.gameVariables.set(name, value);

function noteBattle(opponent: string, outcome: BattleOutcome): void {
  session.battleResults.push({ opponent, outcome });
}

/** The scene events that start with the player on this tile. Not those of people, doors, music and trainers. */
function readyScenes([tileX, tileY]: number[]): string[] {
  const events = loadEventsFromYaml(
    readFileSync(`public/assets/events/spyder_nimrod_middle.yaml`, "utf8"),
  );
  const ctx = {
    session,
    variables: session.player.gameVariables,
    npcs: new Map(),
    player: { tileX, tileY, facing: "left" },
  } as unknown as EventContext;
  return events
    .filter(({ name }) => /Zircon Back|Flashback|Win|Draw/.test(name))
    .filter((event) =>
      event.conditions.every(
        ({ operator, type, args }) =>
          createCondition(type, args).test(ctx, event) === (operator === "is"),
      ),
    )
    .map(({ name }) => name);
}

// baseline/event/argon-versus-zircon. Upstream stops with an error there, and goes by the player's own last battle.
describe("Argon versus Zircon", () => {
  const scenes = () => readyScenes([14, 10]);

  it.each([
    ["YES", { zircon_asked: "yes", zircon_argon: "yes" }, "Flashback Trigger Yes"],
    ["NO", { zircon_asked: "yes", zircon_argon: "no" }, "Flashback Trigger No"],
    ["going back", { zircon_asked: "yes" }, "Flashback Trigger Back"],
    ["the flashback", { zircon_asked: "yes", zircon_argon: "done" }, "Post Flashback"],
  ])("after %s the story goes on", (_name, variables, scene) => {
    noteBattle("spyder_nimrod_argon", "won");
    for (const [name, value] of Object.entries(variables)) setVariable(name, value);
    expect(scenes()).toEqual([scene]);
  });

  it.each([
    ["spyder_nimrod_argon", "Argon Win"],
    ["spyder_nimrod_zircon", "Zircon Win"],
    [undefined, "Draw"],
  ])("with %s as the winner, one of them speaks: %s", (winner, scene) => {
    for (const ownResult of ["won", "lost", "draw"]) {
      setVariable("zircon_argon", "done");
      setVariable("zircon_vs_argon", "yes");
      setVariable("battle_last_result", ownResult);
      if (winner) setVariable("battle_last_winner", winner);
      expect(scenes()).toEqual([scene]);
    }
    setVariable("zircon_vs_argon", "done");
    expect(scenes()).toEqual([]);
  });
});

describe("an old save in Nimrod or behind it", () => {
  const load = (mapKey: string, tileX: number, tileY: number) =>
    leaveClosedParts({ mapKey, tileX, tileY, facing: "up" }, session).mapKey;
  const PLACES: [string, number, number][] = [
    ["spyder_nimrod_bottom", 9, 10],
    ["spyder_nimrod_bottom", 2, 16],
    ["spyder_nimrod_middle", 5, 5],
    ["spyder_route5", 20, 10],
    ["spyder_timber_town", 10, 10],
    ["spyder_timber_center", 6, 6],
    ["spyder_tunnel", 14, 1],
    ["spyder_tunnel_below", 7, 2],
    ["spyder_route6", 1, 14],
    ["spyder_candy_port", 37, 13],
    ["spyder_candy_inn2", 5, 6],
    ["spyder_diamond_hill", 18, 54],
    ["spyder_greenwash", 7, 29],
    ["spyder_candy_town", 30, 3],
    ["spyder_candy_cafe", 5, 3],
    ["spyder_candy_house3", 6, 6],
    ["spyder_candy_hospital3", 5, 7],
  ];
  const staying = () => PLACES.filter(([map, x, y]) => load(map, x, y) === map);

  it("goes on in Flower City, if the player cannot be there yet", () => {
    noteBattle("spyder_nimrod_tru", "lost");
    expect(staying()).toEqual([]);
    expect(load("spyder_nimrod_top", 3, 3)).toBe("spyder_flower_city");
  });

  it("stays where the story can have led", () => {
    setVariable("dojothrimonster", "yes");
    expect(staying()).toEqual(PLACES.slice(0, 3));
    noteBattle("spyder_nimrod_tru", "won");
    expect(staying()).toEqual(PLACES);
  });

  it.each([
    "spyder_nimrod_tru",
    "spyder_route5_goliath",
    "spyder_tunnelb_iris",
    "spyder_greenwash_louis",
  ])("stays after a win over %s, on the way from Candy Town", (trainer) => {
    noteBattle(trainer, "won");
    expect(staying()).toEqual(PLACES);
    const northWest = { mapKey: "spyder_flower_city", tileX: 11, tileY: 4, facing: "left" };
    expect(leaveClosedParts(northWest, session)).toBe(northWest);
  });

  it("stays behind Nimrod and in Tru's office after a journey by boat", () => {
    setVariable("captainreturns", "yes");
    expect(staying()).toEqual([PLACES[1], ...PLACES.slice(3)]);
  });
});
