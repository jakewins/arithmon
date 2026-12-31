import { readFileSync, readdirSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { reach, traps, ourSteps } from "../../scripts/campaign/walk";
import { chancePerStep, encounterDebugFlags, shareOfFrames } from "../game/data/encounters";
import { isKnownMap } from "../game/data/maps";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { Direction, EventContext, EventDef, NpcState } from "../game/event/types";
import { setClock } from "../game/clock";
import { resetSession, session } from "../game/session";
import {
  buildCollision,
  canStep,
  isSwimmable,
  neighbor,
  type TiledMap,
} from "../game/world/collision";
import { exitTiles, rescueTile } from "../game/world/rescue";
import {
  battleEnvironment,
  isShutDoor,
  mayEnterWater,
  settleInWater,
  withoutShutDoors,
} from "../game/world/water";
import { continueWalk, placeWalker, restTile, type Walker } from "../game/world/walker";
import { newWander, updateWander, type Wander } from "../game/world/wander";

// The facts are those of baseline/mechanic/surfing.

const read = (path: string) => readFileSync(`public/assets/${path}`, "utf8");
const eventsOf = (map: string) => loadEventsFromYaml(read(`events/${map}.yaml`));
const tiledOf = (map: string) => JSON.parse(read(`maps/${map}.json`)) as TiledMap;

const SURF = /Surf|Swim|surfable/;
const surfEvents = eventsOf("spyder").filter(({ name }) => SURF.test(name));

/** In front of the houses of Timber Town. */
const LAND = { x: 20, y: 20 };

/** One map with the events of the water, and `extra` ones. */
function visit(map: string, at: { tileX: number; tileY: number }, extra: EventDef[] = []) {
  const collision = buildCollision(tiledOf(map));
  const player: Walker = { ...at, facing: "left" };
  settleInWater(session, collision, { x: at.tileX, y: at.tileY });
  collision.isWaterOpen = mayEnterWater(session);
  const engine = new EventEngine([...extra, ...surfEvents]);
  const npcs = new Map<string, NpcState>();
  const ctx = (): EventContext => ({
    scene: { scene: { key: "OverworldScene" } } as Phaser.Scene,
    session,
    player,
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs,
    controls: { locked: false },
    collision,
  });
  const frames = (count: number) => {
    for (let i = 0; i < count; i++) engine.update(ctx(), 1 / 60);
  };
  /** Would a press of A bring up the question? */
  const isAsked = () => {
    const { conditions } = surfEvents.find(({ name }) => name === "Choice Surf")!;
    const actions = [{ type: "set_variable", args: ["asked:yes"] }];
    const probe = new EventEngine([{ id: 1, name: "probe", conditions, actions }]);
    session.player.gameVariables.remove("asked");
    probe.update({ ...ctx(), interactPressed: true }, 1 / 60);
    return session.player.gameVariables.get("asked") === "yes";
  };
  return { collision, player, frames, npcs, isAsked };
}

/** The nearest pair of a land tile and a water tile, where a step in is possible or not. */
function shoreOf(map: string, isPossible: boolean) {
  const collision = buildCollision(tiledOf(map));
  const open = { ...collision, isWaterOpen: true };
  for (const key of collision.surfable) {
    const [x, y] = key.split(",").map(Number);
    for (const facing of ["up", "down", "left", "right"] as Direction[]) {
      const opposite = { up: "down", down: "up", left: "right", right: "left" } as const;
      const land = neighbor({ x, y }, opposite[facing]);
      if (land.x < 0 || land.y < 0 || land.x >= open.width || land.y >= open.height) continue;
      if (collision.surfable.has(`${land.x},${land.y}`)) continue;
      if (canStep(open, land, facing) === isPossible) {
        return { tileX: land.x, tileY: land.y, facing, water: { tileX: x, tileY: y } };
      }
    }
  }
  throw new Error(`no such shore on ${map}`);
}

const variables = () => session.player.gameVariables;

beforeEach(() => {
  resetSession();
  setClock(new Date(2026, 5, 1, 12));
  encounterDebugFlags.suppress = true;
});

describe("surfing", () => {
  it("asks only with the board, and only where a step in is possible", () => {
    const shore = shoreOf("spyder_paper_town", true);
    const map = visit("spyder_paper_town", shore);
    map.player.facing = shore.facing;
    expect(map.isAsked()).toBe(false);
    session.player.inventory.set("surfboard", 1);
    expect(map.isAsked()).toBe(true);
    map.npcs.set("swimmer", { ...shore.water, facing: "up" } as NpcState);
    expect(map.isAsked()).toBe(false);

    const wall = shoreOf("spyder_leather_town", false);
    const other = visit("spyder_leather_town", wall);
    other.player.facing = wall.facing;
    expect(other.isAsked()).toBe(false);
  });

  it("opens the water after YES, dresses the swimmer, and ends on land", () => {
    session.player.inventory.set("surfboard", 1);
    const shore = shoreOf("spyder_paper_town", true);
    const map = visit("spyder_paper_town", shore);
    const canEnter = () => canStep(map.collision, { x: shore.tileX, y: shore.tileY }, shore.facing);
    map.frames(3);
    expect(canEnter()).toBe(false);

    variables().set("swimming", "yes");
    map.frames(3);
    expect(canEnter()).toBe(true);
    expect(session.player.template).not.toBe("swimmer");

    Object.assign(map.player, shore.water);
    map.frames(3);
    expect(session.player.template).toBe("swimmer");
    expect(session.environment).toBe("ocean");

    Object.assign(map.player, { tileX: shore.tileX, tileY: shore.tileY });
    map.frames(3);
    expect(session.player.template).toBe("adventurer");
    expect(variables().get("swimming")).toBe("no");
    expect(canEnter()).toBe(false);
  });

  it("goes on in the water after a load, and shuts it for a player without the board", () => {
    const { water } = shoreOf("spyder_paper_town", true);
    variables().set("swimming", "yes");
    expect(visit("spyder_paper_town", water).collision.isWaterOpen).toBe(false);

    session.player.inventory.set("surfboard", 1);
    const map = visit("spyder_paper_town", water);
    expect(map.collision.isWaterOpen).toBe(true);
    map.frames(2);
    expect(session.player.template).toBe("swimmer");
  });

  it("shows the sea behind each battle, with half the rolls where the background changes", () => {
    session.player.inventory.set("surfboard", 1);
    const { water } = shoreOf("spyder_dryadsgrove", true);
    const own = eventsOf("spyder_dryadsgrove").filter(({ name }) => /^Environment/.test(name));
    const map = visit("spyder_dryadsgrove", water, own);
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      map.frames(1);
      if (i > 2) seen.add(session.environment);
      if (i > 2) expect(battleEnvironment(session)).toBe("ocean");
    }
    expect([...seen].sort()).toEqual(["grass", "ocean"]);
    setClock(new Date(2026, 5, 1, 23));
    expect(battleEnvironment(session)).toBe("night_ocean");

    const { conditions } = surfEvents.find(({ name }) => name === "Swim Encounters Day")!;
    const chance = (...environments: string[]) =>
      chancePerStep(0.25, conditions, undefined, shareOfFrames(conditions, environments));
    expect(chance("ocean", "ocean")).toBeCloseTo(3.93, 2);
    expect(chance("grass", "ocean")).toBeCloseTo(1.98, 2);
    expect(chance("ocean", "grass")).toBeCloseTo(1.98, 2);
  });

  it("keeps characters who wander at the shore out of the water", () => {
    session.player.inventory.set("surfboard", 1);
    variables().set("swimming", "yes");
    const shore = shoreOf("spyder_paper_town", true);
    const { collision, player } = visit("spyder_paper_town", shore);
    const walker: Walker & { wander: Wander } = { ...shore, wander: newWander() };
    const world = { collision, walkers: [walker] };
    const rules = { isPaused: false, isDoor: () => false };
    Object.assign(player, { tileX: 30, tileY: 10 });
    for (let i = 0; i < 400; i++) {
      placeWalker(walker, { x: shore.tileX, y: shore.tileY });
      walker.walk = undefined;
      updateWander(world, walker, player, 1, rules);
      continueWalk(world, walker);
      expect(isSwimmable(collision, restTile(walker))).toBe(false);
    }
  });

  it("shuts the doors in the water from and to a map that is not ready", () => {
    const collision = buildCollision(tiledOf("spyder_timber_town"));
    const sea = { x: 33, y: 39 };
    const isShut = (from: string, to: string, tile = sea) => isShutDoor(collision, tile, from, to);
    expect(isShut("spyder_timber_town", "spyder_routee")).toBe(true);
    expect(isShut("spyder_routee", "spyder_timber_town")).toBe(true);
    expect(isShut("spyder_timber_town", "spyder_paper_town")).toBe(false);
    expect(isShut("spyder_timber_town", "spyder_routee", LAND)).toBe(false);
  });

  it("joins Route C with Candy Town and its port, Paper Town, Route 1 and the grove, and nothing else yet", () => {
    const collision = buildCollision(tiledOf("spyder_routec"));
    const mapKey = "spyder_routec";
    const events = withoutShutDoors(collision, eventsOf(mapKey), mapKey);
    const open = events.flatMap(({ actions }) =>
      actions.filter(({ type }) => type === "transition_teleport").map(({ args }) => args[1]),
    );
    expect([...new Set(open)].sort()).toEqual([
      "spyder_candy_port.tmx",
      "spyder_candy_town.tmx",
      "spyder_dryadsgrove.tmx",
      "spyder_paper_town.tmx",
      "spyder_route1.tmx",
    ]);
  });
});

const waterMaps = readdirSync("public/assets/maps")
  .map((file) => file.replace(".json", ""))
  .filter((map) => isKnownMap(map) && buildCollision(tiledOf(map)).water.size > 0);

describe("nobody is stranded", () => {
  it("finds all maps with water", () => expect(waterMaps).toHaveLength(16));

  it.each(waterMaps)("%s: with the board, each tile has a way out", (map) => {
    const events = eventsOf(map);
    const collision = { ...buildCollision(tiledOf(map)), isWaterOpen: true };
    const doors = exitTiles(withoutShutDoors(collision, events, map), isKnownMap);
    const keys = doors.map(({ x, y }) => `${x},${y}`);
    const steps = ourSteps(tiledOf(map) as never, collision);
    expect(traps(steps, reach(steps, keys), keys)).toEqual([]);
  });

  it.each(waterMaps)("%s: a player in the water without the board goes ashore", (map) => {
    const events = eventsOf(map);
    const collision = buildCollision(tiledOf(map));
    for (const key of [...collision.water].filter((_, i) => i % 40 === 0)) {
      const [x, y] = key.split(",").map(Number);
      const tile = rescueTile(collision, events, { x, y }, isKnownMap);
      expect(collision.surfable.has(`${tile.x},${tile.y}`)).toBe(false);
    }
  });
});
