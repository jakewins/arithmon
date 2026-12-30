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
import { loadEventsFromYaml } from "../src/game/event/loader";
import { tilesetImage, type TiledMap } from "../src/game/world/collision";
import { ROOT } from "./campaign/upstream";

const ASSETS = join(ROOT, "public/assets");
const TARGET = join(ROOT, "src/game/data/maps.json");

/** What would stop the map from loading. */
function problemsOf(key: string): string[] {
  const map = JSON.parse(readFileSync(join(ASSETS, "maps", `${key}.json`), "utf8")) as TiledMap;
  const problems = map.tilesets.flatMap((tileset) => {
    if (!tileset.image) return [`tileset ${tileset.name ?? "?"} is not embedded, export it again`];
    const image = tilesetImage(tileset);
    return existsSync(join(ASSETS, "maps", image))
      ? []
      : [`public/assets/maps/${image} is missing`];
  });
  for (const layer of map.layers) {
    if (layer.type === "tilelayer" && !Array.isArray(layer.data)) {
      problems.push(`layer ${layer.name} is not in Tiled's CSV format`);
    }
  }
  const events = join(ASSETS, "events", `${key}.yaml`);
  if (existsSync(events)) {
    try {
      loadEventsFromYaml(readFileSync(events, "utf8"));
    } catch (error) {
      problems.push(`events file: ${error}`);
    }
  }
  return problems.map((problem) => `${key}: ${problem}`);
}

const known = (existsSync(TARGET) ? JSON.parse(readFileSync(TARGET, "utf8")) : {}) as Record<
  string,
  MapEntry
>;
const keys = readdirSync(join(ASSETS, "maps"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.replace(/\.json$/, ""))
  .sort();

const problems = keys.flatMap(problemsOf);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// One line per map, so that two branches that add maps seldom touch the same line.
const lines = keys.map((key) => {
  const entry: MapEntry = {
    environment: known[key]?.environment ?? "grass",
    hasEventsFile: existsSync(join(ASSETS, "events", `${key}.yaml`)),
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
