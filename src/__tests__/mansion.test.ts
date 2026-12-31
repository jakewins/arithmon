import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createCondition } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { resetSession, session, type BattleOutcome } from "../game/session";
import { buildCollision, findPath, type Tile, type TiledMap } from "../game/world/collision";
import { leaveClosedParts } from "../game/world/rescue";

const read = (path: string) => readFileSync(`public/assets/${path}`, "utf8");
const topFloor = buildCollision(JSON.parse(read("maps/spyder_mansion_top.json")) as TiledMap);
const events = loadEventsFromYaml(read("events/spyder_mansion_top.yaml"));

beforeEach(() => resetSession());

function note(opponent: string, outcome: BattleOutcome): void {
  session.battleResults.push({ opponent, outcome });
}

/** Where the events put people when the player comes to the top floor. */
function people(): { slug: string; x: number; y: number }[] {
  const ctx = {
    session,
    variables: session.player.gameVariables,
    npcs: new Map(),
    player: { tileX: 9, tileY: 9, facing: "up" },
  } as unknown as EventContext;
  return events
    .filter((event) =>
      event.conditions.every(
        ({ operator, type, args }) =>
          createCondition(type, args).test(ctx, event) === (operator === "is"),
      ),
    )
    .flatMap(({ actions }) => actions.filter(({ type }) => type === "create_npc"))
    .map(({ args: [slug, x, y] }) => ({ slug, x: Number(x), y: Number(y) }));
}

// baseline/map/spyder_mansion_top B8. Upstream's Mickey goes back into the opening for good.
describe("the way to TM: Ubuntu", () => {
  const canPass = () => {
    const taken = new Set(people().map(({ x, y }) => `${x},${y}`));
    const isTaken = ({ x, y }: Tile) => taken.has(`${x},${y}`);
    return findPath(topFloor, { x: 4, y: 10 }, { x: 1, y: 10 }, isTaken) !== undefined;
  };

  it("is open after the fight with Mickey, and stays open", () => {
    expect(people().filter(({ slug }) => slug === "spyder_top_mickey")).toHaveLength(1);
    expect(canPass()).toBe(false);
    note("spyder_top_mickey", "lost");
    expect(canPass()).toBe(false);
    note("spyder_top_mickey", "won");
    expect(people().filter(({ slug }) => slug === "spyder_top_mickey")).toHaveLength(1);
    expect(canPass()).toBe(true);
  });
});

describe("a save in the mansion", () => {
  it.each(["spyder_mansion", "spyder_mansion_basement", "spyder_mansion_top"])(
    "%s: from the old map, goes on at its old door on Route 3",
    (mapKey) => {
      const saved = { mapKey, tileX: 5, tileY: 5, facing: "up" };
      const atOldDoor = { mapKey: "spyder_route3", tileX: 22, tileY: 11 };
      expect(leaveClosedParts(saved, session)).toMatchObject(atOldDoor);
      note("spyder_routea_koan", "lost");
      expect(leaveClosedParts(saved, session)).toMatchObject(atOldDoor);
      note("spyder_route3_twig", "won");
      expect(leaveClosedParts(saved, session)).toMatchObject(atOldDoor);
      note("spyder_routea_koan", "won");
      expect(leaveClosedParts(saved, session)).toBe(saved);
    },
  );

  // A save from the old Route A can go on behind Koan.
  it.each([
    "spyder_routea_rosy",
    "spyder_mansion_lucy",
    "spyder_basement_catholi",
    "spyder_top_jackson",
  ])("stays there after a win over %s, without one over Koan", (opponent) => {
    const saved = { mapKey: "spyder_mansion", tileX: 9, tileY: 8, facing: "up" };
    note(opponent, "won");
    expect(leaveClosedParts(saved, session)).toBe(saved);
  });
});
