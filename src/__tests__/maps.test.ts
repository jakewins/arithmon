import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MAP_REGISTRY,
  getMapEntry,
  isKnownMap,
  readMapProperties,
  toMapKey,
} from "../game/data/maps";
import {
  isMapLoaded,
  getLoadedMap,
  loadAhead,
  loadMap,
  mapsInEvents,
} from "../game/world/mapFiles";
import "../game/event/conditions/locationType";
import { createCondition } from "../game/event/registry";
import type { EventContext, EventDef } from "../game/event/types";
import { tilesetImage, type TiledMap } from "../game/world/collision";

const ASSETS = "public/assets";
const readMaps = new Map<string, TiledMap>();
/** Reads each file once: all maps together take long. */
function readMap(key: string): TiledMap {
  const known = readMaps.get(key);
  if (known) return known;
  const map = JSON.parse(readFileSync(`${ASSETS}/maps/${key}.json`, "utf8")) as TiledMap;
  readMaps.set(key, map);
  return map;
}

describe("the list of maps", () => {
  it("is what scripts/list-maps.ts writes for the files we ship", () => {
    const files = readdirSync(`${ASSETS}/maps`).filter((file) => file.endsWith(".json"));
    expect(Object.keys(MAP_REGISTRY).sort()).toEqual(
      files.map((file) => file.replace(".json", "")).sort(),
    );
    for (const [key, { hasEventsFile }] of Object.entries(MAP_REGISTRY)) {
      expect(existsSync(`${ASSETS}/events/${key}.yaml`), key).toBe(hasEventsFile);
    }
  });

  it("holds maps whose tilesets all have an image", () => {
    const missing = Object.keys(MAP_REGISTRY).flatMap((key) =>
      readMap(key)
        .tilesets.map(tilesetImage)
        .filter((image) => !existsSync(`${ASSETS}/maps/${image}`)),
    );
    expect(missing).toEqual([]);
  });

  it("holds the frames of each animated tile that a map uses", () => {
    const maps = Object.keys(MAP_REGISTRY).map((key) => ({ key, ...readMap(key) }));
    type Tileset = { name: string; tiles?: { id: number; animation?: unknown }[] };
    const animatedIds = ({ name, tiles = [] }: Tileset) =>
      tiles.filter(({ animation }) => animation).map(({ id }) => `${name} ${id}`);
    const animated = new Set(maps.flatMap(({ tilesets }) => tilesets.flatMap(animatedIds)));
    const still = maps.flatMap(({ key, tilesets, layers }) => {
      const known = new Set(tilesets.flatMap(animatedIds));
      const used = new Set(layers.flatMap(({ data = [] }) => data.map((id) => id & 0x1fffffff)));
      const names = [...used].map((id) => {
        const set = tilesets.filter(({ firstgid }) => firstgid <= id).pop();
        return `${set?.name} ${id - (set?.firstgid ?? 0)}`;
      });
      return names.filter((name) => animated.has(name) && !known.has(name)).map((n) => [key, n]);
    });
    expect(still).toEqual([]);
  });

  it("knows a map without loading it, and names one it lacks", () => {
    expect(isKnownMap("spyder_paper_town")).toBe(true);
    expect(isKnownMap("constructor")).toBe(false);
    expect(() => getMapEntry("not_a_map")).toThrow('"not_a_map"');
  });

  it("has every map that a door leads to", () => {
    const lacking = readdirSync(`${ASSETS}/events`).flatMap((file) => {
      const text = readFileSync(`${ASSETS}/events/${file}`, "utf8");
      const targets = [...text.matchAll(/transition_teleport player,([^,\s]+)/g)].map(
        ([, to]) => to,
      );
      return targets.filter((to) => !isKnownMap(toMapKey(to)));
    });
    expect(lacking).toEqual([]);
  });

  it("finds the key for upstream's file names", () => {
    expect(toMapKey("spyder_paper_town.tmx")).toBe("spyder_paper_town");
    expect(toMapKey("spyder_ROUTE1.tmx")).toBe("spyder_route1");
    expect(toMapKey("not_a_map.tmx")).toBe("not_a_map");
  });
});

describe("what a map says about itself", () => {
  // From baseline/mechanic/map-loading, B7 and B9.
  it.each([
    ["spyder_paper_town", "town", false],
    ["spyder_route1", "route", false],
    ["spyder_paper_scoop", "shop", true],
    ["spyder_healing_center", "clinic", true],
    ["spyder_omnichannel1", "dungeon", true],
    ["spyder_downstairs", "notype", true],
    ["starter", "notype", false],
  ])("%s is of type %s, inside: %s", (key, type, inside) => {
    expect(readMapProperties(readMap(key))).toMatchObject({ type, inside });
  });

  it("includes its name and the places around it", () => {
    expect(readMapProperties(readMap("spyder_paper_town"))).toMatchObject({
      slug: "paper_town",
      north: "route1",
      south: "",
      east: "brideswood",
      west: "routec",
    });
  });
});

// From baseline/mechanic/map-loading, B7 and B8.
describe("location_type", () => {
  it.each([
    ["town", "town", true],
    ["town", "route", false],
    ["town:shop", "shop", true],
    ["town:shop", "clinic", false],
    ["all", "dungeon", true],
    ["all", "notype", true],
  ])("%s on a map of type %s: %s", (argument, locationType, expected) => {
    const ctx = { session: { locationType } } as EventContext;
    expect(createCondition("location_type", [argument]).test(ctx, {} as EventDef)).toBe(expected);
  });
});

describe("loading a map", () => {
  /** Has every picture, so only the map and its events are fetched. */
  const game = {
    textures: { exists: () => true },
    cache: { tilemap: { add() {} }, text: { add() {} } },
  } as unknown as Phaser.Game;
  const realFetch = globalThis.fetch;
  let asked: string[] = [];
  /** How many requests for a path fail before one works. */
  let failures: Record<string, number> = {};

  beforeEach(() => {
    vi.useFakeTimers();
    asked = [];
    failures = {};
    globalThis.fetch = async (input) => {
      const path = String(input);
      asked.push(path);
      if ((failures[path] ?? 0) > 0) {
        failures[path]--;
        return new Response("no", { status: 503 });
      }
      return new Response(readFileSync(`public/${path}`));
    };
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.fetch = realFetch;
  });

  it("gives the map and its events, and asks for each file once", async () => {
    await Promise.all([loadMap(game, "spyder_route1"), loadMap(game, "spyder_route1")]);
    await loadMap(game, "spyder_route1");
    expect(asked.sort()).toEqual([
      "assets/events/spyder.yaml",
      "assets/events/spyder_cathedral.yaml",
      "assets/events/spyder_route1.yaml",
      "assets/maps/spyder_route1.json",
    ]);
    const { events, tiled } = getLoadedMap("spyder_route1");
    expect(tiled.width).toBe(40);
    expect(mapsInEvents(events)).toContain("spyder_paper_town");
    expect(events.map((event) => event.name)).toContain("Teleport Faint");
  });

  it("asks for the campaign's events only once, and gives them to each map of the campaign", async () => {
    await loadMap(game, "spyder_paper_town");
    expect(asked).not.toContain("assets/events/spyder.yaml");
    const names = getLoadedMap("spyder_paper_town").events.map((event) => event.name);
    expect(names.filter((name) => name === "Teleport Faint")).toHaveLength(1);
  });

  it("knows each campaign map in the assets by its scenario", () => {
    const others = Object.keys(MAP_REGISTRY)
      .filter((key) => key.startsWith("spyder_"))
      .filter((key) => !readMap(key).properties?.some((p) => p.value === "spyder"));
    expect(others).toEqual([]);
  });

  it("tries a file again", async () => {
    failures["assets/maps/spyder_downstairs.json"] = 2;
    const loaded = loadMap(game, "spyder_downstairs");
    await vi.runAllTimersAsync();
    await loaded;
    expect(isMapLoaded("spyder_downstairs")).toBe(true);
  });

  it("fails with the name of the file, and works when asked again later", async () => {
    failures["assets/events/spyder_bedroom.yaml"] = 3;
    const failed = expect(loadMap(game, "spyder_bedroom")).rejects.toThrow("spyder_bedroom.yaml");
    await vi.runAllTimersAsync();
    await failed;
    expect(isMapLoaded("spyder_bedroom")).toBe(false);
    await loadMap(game, "spyder_bedroom");
    expect(isMapLoaded("spyder_bedroom")).toBe(true);
  });

  it("tries a file that never answers twice", async () => {
    globalThis.fetch = (input, init) => {
      asked.push(String(input));
      return new Promise((_, reject) =>
        init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason)),
      );
    };
    const failed = expect(loadMap(game, "qa_npc_stage")).rejects.toThrow("nothing arrived");
    await vi.runAllTimersAsync();
    await failed;
    expect(asked).toEqual(["assets/maps/qa_npc_stage.json", "assets/maps/qa_npc_stage.json"]);
  });

  it("gets the files of all maps ahead of time, one by one, and uses those later", async () => {
    failures["assets/events/spyder_route3.yaml"] = 2;
    let open = 0;
    let mostOpen = 0;
    const answer = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      mostOpen = Math.max(mostOpen, ++open);
      return answer(input, init).finally(() => open--);
    };
    let isDone = false;
    void loadAhead(game, []).then(() => (isDone = true));
    while (!isDone) await vi.advanceTimersByTimeAsync(1000);
    expect(mostOpen).toBe(1);

    globalThis.fetch = () => Promise.reject(new Error("a newer version is out"));
    for (const mapKey of Object.keys(MAP_REGISTRY)) await loadMap(game, mapKey);
    expect(Object.keys(MAP_REGISTRY).every(isMapLoaded)).toBe(true);
  });

  it("fails with the name of a map that does not exist", async () => {
    await expect(loadMap(game, "not_a_map")).rejects.toThrow('"not_a_map"');
    expect(asked).toEqual([]);
  });
});
