import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventDef } from "../game/event/types";
import { buildCollision, neighbor, type Tile } from "../game/world/collision";
import { exitTiles } from "../game/world/rescue";
import { advanceStep, continueWalk, restTile, type Walker } from "../game/world/walker";
import { newWander, updateWander, type Wander } from "../game/world/wander";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const keyOf = ({ x, y }: Tile) => `${x},${y}`;

interface Wanderer extends Walker {
  wander?: Wander;
}

const FPS = 60;
const FAR_AWAY: Walker = { tileX: -9, tileY: -9, facing: "down" };

/** Runs characters on a real map as the scene does. `random` gives the same numbers each time. */
function wanderOn(map: string, npcs: Wanderer[], player: Walker = FAR_AWAY) {
  const events = loadEventsFromYaml(read(`public/assets/events/${map}.yaml`));
  const doors = new Set(exitTiles(events, () => true).map(keyOf));
  const collision = buildCollision(JSON.parse(read(`public/assets/maps/${map}.json`)));
  const world = { collision, walkers: [player, ...npcs] };
  let seed = 1;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const run = (seconds: number, isPaused = false, eachFrame = () => {}) => {
    for (let frame = 0; frame < seconds * FPS; frame++) {
      for (const npc of npcs) advanceStep(world, npc, 1 / FPS);
      for (const npc of npcs) continueWalk(world, npc);
      const rules = { isPaused, isDoor: (tile: Tile) => doors.has(keyOf(tile)), random };
      for (const npc of npcs) updateWander(world, npc, player, 1 / FPS, rules);
      eachFrame();
    }
  };
  return { run, doors, collision };
}

const createMom = (): Wanderer => ({
  tileX: 5,
  tileY: 5,
  facing: "down",
  wander: newWander(1, { from: { x: 1, y: 2 }, to: { x: 7, y: 5 } }),
});

describe("updateWander", () => {
  it("lets Mom use the same tiles as upstream, one step a second", () => {
    const mom = createMom();
    const { run } = wanderOn("spyder_downstairs", [mom]);
    const tiles = new Set<string>();
    let steps = 0;
    let previous = mom.step;
    run(1800, false, () => {
      if (mom.step && mom.step !== previous) steps++;
      previous = mom.step;
      tiles.add(keyOf(restTile(mom)));
    });
    expect(Math.abs(steps - 1800)).toBeLessThanOrEqual(1);
    // baseline/npc/spyder_papertown_mom, B2.
    expect([...tiles].sort()).toEqual(
      ["1,2 1,3 1,5 2,2 2,3 2,4 2,5 3,2 3,3 3,4 3,5 4,2 4,3 4,4 4,5"]
        .concat("5,2 5,3 5,4 5,5 6,2 6,3 6,5 7,2 7,3 7,5")
        .flatMap((row) => row.split(" ")),
    );
  });

  it.each([
    { name: "a dialog is open", isPaused: true, facing: "down", moves: false },
    { name: "the player looks at her", isPaused: false, facing: "left", moves: false },
    { name: "the player looks away", isPaused: false, facing: "up", moves: true },
  ] as const)("$name: moves is $moves", ({ isPaused, facing, moves }) => {
    const mom = createMom();
    const { run } = wanderOn("spyder_downstairs", [mom], { tileX: 6, tileY: 5, facing });
    let hasMoved = false;
    run(10, isPaused, () => (hasMoved ||= mom.step !== undefined));
    expect(hasMoved).toBe(moves);
  });
});

/** Every character of a map that our events let wander, on its first tile. */
function wanderersOf(events: EventDef[]): Wanderer[] {
  const actions = events.flatMap((event) => event.actions);
  const boxes = new Map(
    actions.filter((a) => a.type === "char_wander").map(({ args }) => [args[0], args]),
  );
  return actions
    .filter((a) => a.type === "create_npc" && (a.args[3] === "wander" || boxes.has(a.args[0])))
    .map(({ args: [, x, y] }) => ({
      tileX: Number(x),
      tileY: Number(y),
      facing: "down",
      wander: newWander(),
    }));
}

const MAPS_WITH_WANDERERS = readdirSync(new URL("../../public/assets/events", import.meta.url))
  .filter((file) => /,wander\b|char_wander/.test(read(`public/assets/events/${file}`)))
  .map((file) => file.replace(".yaml", ""));

describe("characters that wander for 20 minutes", () => {
  it.each(MAPS_WITH_WANDERERS)("on %s keep off doors and each other", (map) => {
    const npcs = wanderersOf(loadEventsFromYaml(read(`public/assets/events/${map}.yaml`)));
    expect(npcs.length).toBeGreaterThan(0);
    const { run, doors, collision } = wanderOn(map, npcs);
    const faults = new Set<string>();
    let previous: Tile[] = [];
    run(1200, false, () => {
      const tiles = npcs.map(restTile);
      const isSame = tiles.every(({ x, y }, i) => x === previous[i]?.x && y === previous[i].y);
      if (isSame) return;
      previous = tiles;
      if (new Set(tiles.map(keyOf)).size < tiles.length) faults.add("shared tile");
      for (const { x, y } of tiles) {
        if (doors.has(keyOf({ x, y }))) faults.add(`on the door ${x},${y}`);
        const isOnMap = x >= 0 && y >= 0 && x < collision.width && y < collision.height;
        if (!isOnMap) faults.add(`off the map at ${x},${y}`);
      }
    });
    expect([...faults]).toEqual([]);
  });

  it("frees a player that it shuts in, once the player looks away", () => {
    // Below the ledge on Route 1. Upstream puts Bjorn here.
    const bjorn: Wanderer = { tileX: 13, tileY: 11, facing: "down", wander: newWander() };
    const player: Walker = { tileX: 13, tileY: 10, facing: "down" };
    const { run } = wanderOn("spyder_route1", [bjorn], player);
    run(10);
    expect(restTile(bjorn)).toEqual(neighbor({ x: 13, y: 10 }, "down"));
    player.facing = "up";
    run(5);
    expect(restTile(bjorn)).not.toEqual({ x: 13, y: 11 });
  });

  // Alpha and Beta of Route C. On land they would stay there in their swimsuits when the water shuts.
  it("keeps swimmers in the water", () => {
    const swimmers = [
      { tileX: 30, tileY: 22, facing: "down", wander: newWander() },
      { tileX: 30, tileY: 10, facing: "down", wander: newWander() },
    ] satisfies Wanderer[];
    const { run, collision } = wanderOn("spyder_routec", swimmers);
    collision.isWaterOpen = true;
    const tiles = new Set<string>();
    run(1200, false, () => swimmers.forEach((swimmer) => tiles.add(keyOf(restTile(swimmer)))));
    expect(tiles.size).toBeGreaterThan(50);
    expect([...tiles].filter((key) => !collision.surfable.has(key))).toEqual([]);
  });
});
