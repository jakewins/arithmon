import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Direction, EventDef } from "../game/event/types";
import {
  buildCollision,
  canStep,
  carriedDirection,
  findPath,
  neighbor,
  type Tile,
  type TiledMap,
} from "../game/world/collision";
import { resetSession, session } from "../game/session";
import { leaveClosedParts, rescueTile } from "../game/world/rescue";
import {
  RUN_SPEED,
  WALK_SPEED,
  advanceStep,
  beginWalk,
  continueWalk,
  placeWalker,
  restTile,
  startStep,
  walkTowards,
  type Walker,
} from "../game/world/walker";

const DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

const readJson = (path: string) =>
  JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"));

/** Together these have every kind of ledge, cliff, fence and water tile of our real maps. */
const REAL_MAPS = [
  "spyder_brideswood",
  "spyder_citypark",
  "spyder_cotton_cafe",
  "spyder_cotton_scoop",
  "spyder_cotton_town",
  "spyder_downstairs",
  "spyder_omnichannel1",
  "spyder_paper_rival_downstairs",
  "spyder_paper_town",
  "spyder_route1",
  "spyder_route2",
];

type Properties = Record<string, string | undefined>;

/** A 3x3 map with one object, or one tile of a real tileset, on its middle tile. */
function mapWith(options: {
  tile?: number;
  box?: Properties;
  line?: { x: number; y: number }[];
}): TiledMap {
  const { tile = 0, box, line } = options;
  const objects = [];
  if (box) {
    const properties = Object.entries(box).map(([name, value]) => ({ name, value }));
    objects.push({ type: "collision", x: 16, y: 16, width: 16, height: 16, properties });
  }
  if (line) {
    objects.push({ type: "collision-line", x: 16, y: 16, width: 0, height: 0, polyline: line });
  }
  return {
    width: 3,
    height: 3,
    tilewidth: 16,
    tilesets: [{ name: "core_outdoor_water", firstgid: 1 }],
    layers: [
      { type: "tilelayer", name: "Ground", data: [0, 0, 0, 0, tile, 0, 0, 0, 0] },
      { type: "objectgroup", name: "Objects", objects },
    ],
  };
}

const MIDDLE = { x: 1, y: 1 };
/** Where to start so that a step in the direction ends in the middle. */
const BEFORE_MIDDLE = {
  up: { x: 1, y: 2 },
  down: { x: 1, y: 0 },
  left: { x: 2, y: 1 },
  right: { x: 0, y: 1 },
};

/** The directions in which a character can step into and out of the middle, as "udlr". */
function middleOf(map: TiledMap) {
  const collision = buildCollision(map);
  const letters = (dirs: Direction[]) => dirs.map((dir) => dir[0]).join("");
  return {
    into: letters(DIRECTIONS.filter((dir) => canStep(collision, BEFORE_MIDDLE[dir], dir))),
    out: letters(DIRECTIONS.filter((dir) => canStep(collision, MIDDLE, dir))),
  };
}

describe("canStep", () => {
  it.each([
    { name: "an empty tile", map: {}, into: "udlr", out: "udlr" },
    { name: "a plain box", map: { box: {} }, into: "", out: "udlr" },
    {
      name: "entry from two sides",
      map: { box: { enter_from: "up, left" } },
      into: "dr",
      out: "udlr",
    },
    {
      name: "exits only: the other sides let in",
      map: { box: { exit_from: "down" } },
      into: "dlr",
      out: "d",
    },
    { name: "a ledge", map: { box: { enter_from: "up", endure: "down" } }, into: "d", out: "d" },
    { name: "water", map: { tile: 1 }, into: "", out: "udlr" },
    {
      name: "a box over water",
      map: { tile: 1, box: { enter_from: "up" } },
      into: "d",
      out: "udlr",
    },
    { name: "ice", map: { box: { key: "slide" } }, into: "udlr", out: "udlr" },
    {
      name: "a line above and left",
      map: {
        line: [
          { x: 0, y: 16 },
          { x: 0, y: 0 },
          { x: 16, y: 0 },
        ],
      },
      into: "ul",
      out: "dr",
    },
  ])("$name", ({ map, into, out }) => {
    expect(middleOf(mapWith(map))).toEqual({ into, out });
  });

  it("stops at the map edge and at other characters", () => {
    const collision = buildCollision(mapWith({}));
    expect(canStep(collision, { x: 0, y: 0 }, "left")).toBe(false);
    expect(canStep(collision, { x: 0, y: 1 }, "right", ({ x, y }) => x === 1 && y === 1)).toBe(
      false,
    );
  });

  it.each(REAL_MAPS)("agrees with upstream on %s", (map) => {
    const collision = buildCollision(readJson(`public/assets/maps/${map}.json`));
    const upstream: { moves: Record<string, string> } = readJson(
      `baseline/map/${map}/walkability.json`,
    );
    const differing = [];
    for (let y = 0; y < collision.height; y++) {
      for (let x = 0; x < collision.width; x++) {
        for (const dir of DIRECTIONS) {
          const isOpen = upstream.moves[`${x},${y}`]?.includes(dir[0]) ?? false;
          if (canStep(collision, { x, y }, dir) !== isOpen) differing.push(`${x},${y} ${dir}`);
        }
      }
    }
    expect(differing).toEqual([]);
  });
});

describe("rescueTile", () => {
  const door = (x: number, y: number): EventDef => ({
    id: 1,
    name: "door",
    x,
    y,
    conditions: [{ operator: "is", type: "variable_set", args: ["story:done"] }],
    actions: [{ type: "transition_teleport", args: ["player", "town.tmx", "1", "1", "0.3"] }],
  });
  const isTown = (map: string) => map === "town";
  // A wall between the rows 0 and 1, so that the top row is shut off.
  const line = [
    { x: -16, y: 0 },
    { x: 32, y: 0 },
  ];

  it.each([
    { name: "keeps a good tile, also if the door waits for the story", start: [0, 2], end: [0, 2] },
    { name: "leaves a part without a door", start: [0, 0], end: [0, 1] },
    { name: "comes back onto the map", start: [9, 2], end: [2, 2] },
  ])("$name", ({ start, end }) => {
    const collision = buildCollision(mapWith({ line }));
    const [x, y] = start;
    expect(rescueTile(collision, [door(2, 2)], { x, y }, isTown)).toEqual({ x: end[0], y: end[1] });
  });

  it("leaves a solid tile, also without doors on the map", () => {
    const collision = buildCollision(mapWith({ box: {} }));
    for (const events of [[], [door(2, 2)]]) {
      const tile = rescueTile(collision, events, MIDDLE, isTown);
      expect(tile).not.toEqual(MIDDLE);
      expect(Math.abs(tile.x - 1) + Math.abs(tile.y - 1)).toBe(1);
    }
  });

  it("does not put the player on a character", () => {
    const collision = buildCollision(mapWith({ line }));
    const guard: EventDef = {
      id: 2,
      name: "guard",
      conditions: [{ operator: "not", type: "char_exists", args: ["guard"] }],
      actions: [{ type: "create_npc", args: ["guard", "1", "1"] }],
    };
    const events = [door(2, 2), guard];
    expect(rescueTile(collision, events, { x: 1, y: 0 }, isTown)).not.toEqual(MIDDLE);
    expect(rescueTile(collision, events, MIDDLE, isTown)).toEqual(MIDDLE);
  });

  it("does not count a door to a map that we do not have", () => {
    const collision = buildCollision(mapWith({ line }));
    expect(rescueTile(collision, [door(0, 0)], { x: 1, y: 2 }, () => false)).toEqual({
      x: 1,
      y: 2,
    });
  });
});

describe("findPath", () => {
  it("goes around a thin wall", () => {
    const collision = buildCollision(
      mapWith({
        line: [
          { x: 0, y: 0 },
          { x: 32, y: 0 },
        ],
      }),
    );
    expect(findPath(collision, { x: 1, y: 0 }, MIDDLE)).toEqual(["left", "down", "right"]);
  });

  it("goes around one-way tiles in Paper Town", () => {
    const collision = buildCollision(readJson("public/assets/maps/spyder_paper_town.json"));
    let tile = { x: 13, y: 5 };
    for (const dir of findPath(collision, tile, { x: 23, y: 13 }) ?? []) {
      expect(canStep(collision, tile, dir)).toBe(true);
      tile = neighbor(tile, dir);
    }
    expect(tile).toEqual({ x: 23, y: 13 });
  });

  it("takes upstream's path of several short ones", () => {
    const collision = buildCollision(readJson("public/assets/maps/spyder_paper_scoop.json"));
    // Dante's walks in baseline/event/scoop-queue.
    const queue = [3, 4, 5, 6, 7, 8].map((y) => ({ x: 4, y }));
    const isOccupied = ({ x, y }: Tile) =>
      [...queue, { x: 7, y: 6 }].some((tile) => tile.x === x && tile.y === y);
    const path = (from: Tile, to: Tile) => findPath(collision, from, to, isOccupied);
    expect(path({ x: 7, y: 7 }, { x: 5, y: 3 })).toEqual(["left", "up", "up", "left", "up", "up"]);
    expect(path({ x: 5, y: 8 }, { x: 7, y: 7 })).toEqual(["right", "up", "right"]);
  });

  it("finds nothing when the way is closed", () => {
    expect(findPath(buildCollision(mapWith({ box: {} })), { x: 0, y: 0 }, MIDDLE)).toBeUndefined();
  });
});

describe("walker", () => {
  const TILE_TIME = 1 / WALK_SPEED;
  const at = (x: number, y: number, facing: Direction = "down"): Walker => ({
    tileX: x,
    tileY: y,
    facing,
  });

  // As upstream, whose tile position rounds down.
  it.each([
    { dir: "up", during: { tileX: 1, tileY: 0 } },
    { dir: "down", during: { tileX: 1, tileY: 1 } },
    { dir: "left", during: { tileX: 0, tileY: 1 } },
    { dir: "right", during: { tileX: 1, tileY: 1 } },
  ] as const)("is on tile $during in the middle of a step $dir", ({ dir, during }) => {
    const world = { collision: buildCollision(mapWith({})), walkers: [] };
    const walker = at(1, 1);
    expect(startStep(world, walker, dir)).toBe(true);
    expect(advanceStep(world, walker, TILE_TIME / 2)).toBe(false);
    expect(walker).toMatchObject(during);
    expect(advanceStep(world, walker, TILE_TIME)).toBe(true);
    expect({ x: walker.tileX, y: walker.tileY }).toEqual(restTile(walker));
    expect(walker.step).toBeUndefined();
  });

  it("only turns when it is blocked", () => {
    const walker = at(1, 0);
    const world = { collision: buildCollision(mapWith({ box: {} })), walkers: [walker] };
    expect(startStep(world, walker, "down")).toBe(false);
    expect(walker).toEqual(at(1, 0, "down"));
  });

  it("is carried on by a ledge", () => {
    const map = mapWith({ box: { enter_from: "up", endure: "down" } });
    const world = { collision: buildCollision(map), walkers: [] };
    expect(carriedDirection(world.collision, MIDDLE, "down")).toBe("down");
    const walker = at(1, 0);
    startStep(world, walker, "down");
    advanceStep(world, walker, TILE_TIME);
    advanceStep(world, walker, TILE_TIME);
    expect(walker).toEqual(at(1, 2));
  });

  it("does not share a tile with another walker", () => {
    const [a, b] = [at(0, 1), at(2, 1)];
    const world = { collision: buildCollision(mapWith({})), walkers: [a, b] };
    startStep(world, a, "right");
    expect(startStep(world, b, "left")).toBe(false);
  });

  it("walks around a character to its goal", () => {
    const walker = at(0, 1);
    const world = { collision: buildCollision(mapWith({})), walkers: [walker, at(1, 1)] };
    const goal = { x: 2, y: 1 };
    let frames = 0;
    while (walkTowards(world, walker, goal) === "walking" && frames++ < 200) {
      advanceStep(world, walker, 1 / 60);
      expect(restTile(walker)).not.toEqual(MIDDLE);
    }
    expect(walkTowards(world, walker, goal)).toBe("arrived");
    expect(walkTowards(world, walker, MIDDLE)).toBe("no_path");
  });

  // As Goliath, whose goal the player walks over: baseline/battle/spyder_route5_goliath.
  it("keeps its way while someone crosses it, also over the goal", () => {
    const [walker, other] = [at(0, 0), at(2, 2)];
    const world = { collision: buildCollision(mapWith({})), walkers: [walker, other] };
    const goal = { x: 1, y: 2 };
    const go = () => {
      const status = walkTowards(world, walker, goal);
      for (const each of world.walkers) advanceStep(world, each, TILE_TIME / 4);
      return status;
    };
    for (let i = 0; i < 4; i++) go();
    startStep(world, other, "left");
    for (let i = 0; i < 4; i++) expect(go()).toBe("walking");
    expect(restTile(other)).toEqual(goal);
    startStep(world, other, "right");
    let frames = 0;
    while (go() === "walking" && frames++ < 200);
    expect(restTile(walker)).toEqual(goal);
  });

  it("ends a walk to a ledge where the ledge puts it", () => {
    const map = mapWith({ box: { enter_from: "up", endure: "down" } });
    const walker = at(1, 0);
    const world = { collision: buildCollision(map), walkers: [walker] };
    beginWalk(world, walker, { type: "to", goal: MIDDLE });
    for (let frame = 0; frame < 60; frame++) {
      advanceStep(world, walker, 1 / 60);
      continueWalk(world, walker);
    }
    expect(walker).toEqual(at(1, 2));
  });

  it("waits on fixed steps until the way is free", () => {
    const [walker, other] = [at(0, 1), at(1, 1)];
    const world = { collision: buildCollision(mapWith({})), walkers: [walker, other] };
    const run = (frames: number) => {
      for (let frame = 0; frame < frames; frame++) {
        advanceStep(world, walker, 1 / 60);
        continueWalk(world, walker);
      }
    };
    beginWalk(world, walker, { type: "along", steps: ["right", "down"] });
    run(60);
    expect(walker).toMatchObject({ tileX: 0, tileY: 1, walk: { steps: ["right", "down"] } });
    placeWalker(other, { x: 2, y: 2 });
    run(60);
    expect(walker).toEqual(at(1, 2));
  });

  it("runs until it stops", () => {
    const walker = at(0, 0);
    const world = { collision: buildCollision(mapWith({})), walkers: [walker] };
    const speeds: (number | undefined)[] = [];
    const walkTo = (x: number, y: number) => {
      beginWalk(world, walker, { type: "to", goal: { x, y } });
      while (walker.walk) {
        speeds.push(walker.step?.speed);
        walker.speed ??= speeds.length === 1 ? RUN_SPEED : undefined;
        advanceStep(world, walker, 1);
        continueWalk(world, walker);
      }
    };
    walkTo(2, 0);
    walkTo(2, 1);
    expect(speeds).toEqual([WALK_SPEED, RUN_SPEED, WALK_SPEED]);
  });
});

describe("an old save in Scoop", () => {
  it.each([
    ["before the way there is open", "", "", "spyder_flower_city"],
    ["after the boat trip", "captainreturns", "", "spyder_scoop3"],
    ["after Route 5", "", "spyder_route5_goliath", "spyder_scoop3"],
  ])("%s", (_name, variable, opponent, expected) => {
    resetSession();
    if (variable) session.player.gameVariables.set(variable, "yes");
    const win = { opponent, outcome: "won", location: "", turns: 1, timestamp: 0 } as const;
    if (opponent) session.battleResults.push(win);
    const saved = { mapKey: "spyder_scoop3", tileX: 2, tileY: 10, facing: "up" };
    expect(leaveClosedParts(saved, session).mapKey).toBe(expected);
  });
});

describe("an old save in Flower City", () => {
  const CLINIC = [16, 16];
  it.each([
    ["in the north west", [3, 3], "", CLINIC],
    ["at Nimrod's door", [19, 9], "", CLINIC],
    ["in the yard of the dojo", [34, 15], "", CLINIC],
    ["in the north west, after the dojo", [3, 3], "dojothrimonster", [3, 3]],
    ["in the north west, back from Timber Town", [3, 3], "captainreturns", [3, 3]],
    ["in the town", [12, 12], "", [12, 12]],
  ])("%s", (_name, [tileX, tileY], variable, expected) => {
    resetSession();
    const { player } = session;
    if (variable) player.gameVariables.set(variable, "yes");
    const saved = { mapKey: "spyder_flower_city", tileX, tileY, facing: "up" };
    const { tileX: x, tileY: y } = leaveClosedParts(saved, session);
    expect([x, y]).toEqual(expected);
  });
});
