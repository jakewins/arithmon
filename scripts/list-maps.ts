/**
 * Writes src/game/data/maps.json: the maps that the game knows, from the files in public/assets.
 *
 *   npx tsx scripts/list-maps.ts
 *
 * A map is `maps/<key>.json` as Tiled exports it, with its tilesets in the file and their images in
 * the same directory. Its events are in `events/<key>.yaml`, or else in the map file.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { MapEntry } from "../src/game/data/maps";
import "../src/game/event/engine";
import {
  loadEventsFromTiled,
  loadEventsFromYaml,
  type TiledObject,
} from "../src/game/event/loader";
import { isKnownAction, isKnownCondition } from "../src/game/event/registry";
import type { EventDef } from "../src/game/event/types";
import { tilesetImage, type TiledMap } from "../src/game/world/collision";
import { ROOT } from "./campaign/upstream";

const ASSETS = join(ROOT, "public/assets");
const TARGET = join(ROOT, "src/game/data/maps.json");
const DEFAULT_ENVIRONMENT = "grass";

const eventsPath = (key: string) => join(ASSETS, "events", `${key}.yaml`);

/** Throws if there is no such file, or if it is not a map. */
function readMap(key: string): TiledMap {
  const map = JSON.parse(readFileSync(join(ASSETS, "maps", `${key}.json`), "utf8")) as TiledMap;
  for (const list of ["layers", "tilesets"] as const) {
    if (!Array.isArray(map[list])) throw new Error(`the map has no ${list}`);
  }
  return map;
}

/** What would stop the map from loading. */
function problemsOf(map: TiledMap): string[] {
  const problems = map.tilesets.flatMap((tileset) => {
    if (!tileset.image) return [`tileset ${tileset.name ?? "?"} is not embedded, export it again`];
    const image = tilesetImage(tileset);
    if (existsSync(join(ASSETS, "maps", image))) return [];
    return [`public/assets/maps/${image} is missing`];
  });
  for (const layer of map.layers) {
    if (layer.type === "tilelayer" && !Array.isArray(layer.data)) {
      problems.push(`layer ${layer.name} is not in Tiled's CSV format`);
    }
  }
  return problems;
}

function readEvents(key: string, map: TiledMap): EventDef[] {
  const path = eventsPath(key);
  if (existsSync(path)) return loadEventsFromYaml(readFileSync(path, "utf8"));
  const objects = map.layers.flatMap((layer) => layer.objects ?? []) as TiledObject[];
  return loadEventsFromTiled(objects, map.tilewidth);
}

/** What the game does not have. The event stops there, and a condition is never true. */
function unknownsIn(events: EventDef[]): string[] {
  const actions = events.flatMap((e) => e.actions.map(({ type }) => type));
  const conditions = events.flatMap((e) => e.conditions.map(({ type }) => type));
  return [
    ...actions.filter((type) => !isKnownAction(type)).map((type) => `action ${type}`),
    ...conditions.filter((type) => !isKnownCondition(type)).map((type) => `condition ${type}`),
  ];
}

const known = (existsSync(TARGET) ? JSON.parse(readFileSync(TARGET, "utf8")) : {}) as Record<
  string,
  MapEntry
>;
const keys = readdirSync(join(ASSETS, "maps"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.replace(/\.json$/, ""))
  .sort();

const problems: string[] = [];
for (const key of keys) {
  try {
    const map = readMap(key);
    problems.push(...problemsOf(map).map((problem) => `${key}: ${problem}`));
    for (const unknown of new Set(unknownsIn(readEvents(key, map)))) {
      console.warn(`warning: ${key}: the game has no ${unknown}`);
    }
  } catch (error) {
    problems.push(`${key}: ${error instanceof Error ? error.message : error}`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error("maps.json is not changed.");
  process.exit(1);
}

// One line per map, so that two branches that add maps seldom touch the same line.
const lines = keys.map((key) => {
  const entry: MapEntry = {
    environment: known[key]?.environment ?? DEFAULT_ENVIRONMENT,
    hasEventsFile: existsSync(eventsPath(key)),
  };
  return `  ${JSON.stringify(key)}: ${JSON.stringify(entry)}`;
});
writeFileSync(TARGET, `{\n${lines.join(",\n")}\n}\n`);

const names = (list: string[]) => (list.length ? `: ${list.join(", ")}` : "");
const added = keys.filter((key) => !known[key]);
const gone = Object.keys(known).filter((key) => !keys.includes(key));
console.log(
  `${keys.length} maps, ${added.length} new${names(added)}, ${gone.length} gone${names(gone)}`,
);
if (added.length) {
  console.log(
    `Battle background "${DEFAULT_ENVIRONMENT}"${names(added)}. If that is wrong, edit maps.json. ` +
      "A renamed map loses the one it had.",
  );
}
