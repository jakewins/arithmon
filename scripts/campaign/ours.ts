/** Reads our side of the campaign: map registry, map files, events and engine names. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { MAP_REGISTRY, readMapProperties, type MapProperties } from "../../src/game/data/maps";
import { buildCollision, type Collision } from "../../src/game/world/collision";
import { readMap, type TiledMap } from "./tiled";
import { ROOT, tmxEvents, yamlEvents, type GameEvent } from "./upstream";

const PUBLIC = join(ROOT, "public");
const EVENTS = join(ROOT, "src/game/event");

export interface OurMap {
  key: string;
  properties: MapProperties;
  tiled: TiledMap;
  collision: Collision;
  events: GameEvent[];
  /** False if maps.json does not know the events file. Then it never loads. */
  eventsLoaded: boolean;
}

/** Our key for an upstream map: names differ in case and underscores. */
export function ourMapKey(upstreamSlug: string): string | undefined {
  const flat = (s: string) => s.toLowerCase().replace(/_/g, "");
  return Object.keys(MAP_REGISTRY).find((k) => flat(k) === flat(upstreamSlug));
}

export function readOurMap(upstreamSlug: string): OurMap | undefined {
  const key = ourMapKey(upstreamSlug);
  if (!key) return undefined;
  const path = join(PUBLIC, "assets/maps", `${key}.json`);
  const events = join(PUBLIC, "assets/events", `${key}.yaml`);
  const { hasEventsFile } = MAP_REGISTRY[key];
  const source = JSON.parse(readFileSync(path, "utf8"));
  const tiled = readMap(path);
  return {
    key,
    properties: readMapProperties(source),
    tiled,
    collision: buildCollision(source),
    events: hasEventsFile ? yamlEvents(events).events : tmxEvents(tiled),
    eventsLoaded: hasEventsFile === existsSync(events),
  };
}

/** Names passed to registerAction or registerCondition. */
export function registered(kind: "Action" | "Condition"): Set<string> {
  const dir = join(EVENTS, `${kind.toLowerCase()}s`);
  const source = readdirSync(dir)
    .map((f) => readFileSync(join(dir, f), "utf8"))
    .join("\n");
  const names = source.matchAll(new RegExp(`(?:register|stub)${kind}\\(\\s*"(\\w+)"`, "g"));
  return new Set([...names].map((m) => m[1]));
}

/** Actions which only log a warning. */
export function stubActions(): Set<string> {
  const source = readFileSync(join(EVENTS, "actions/stubs.ts"), "utf8");
  return new Set([...source.matchAll(/^stubAction\("(\w+)"/gm)].map((m) => m[1]));
}

export function hasAsset(path: string): boolean {
  return existsSync(join(PUBLIC, "assets", path));
}

export function readMessages(path: string): Map<string, string> {
  const out = new Map<string, string>();
  let id = "";
  let field = "";
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^(msgid|msgstr)?\s*"(.*)"\s*$/);
    if (!m) continue;
    if (m[1]) field = m[1];
    if (field === "msgid") id = m[1] ? m[2] : id + m[2];
    else out.set(id, m[1] ? m[2] : (out.get(id) ?? "") + m[2]);
  }
  return out;
}
