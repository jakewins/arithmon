/** Reads the parts of the pinned Tuxemon clone that the spyder campaign uses. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { readMap, readTileProps, type Props, type TiledMap } from "./tiled";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const MOD = join(ROOT, "upstream/mods/tuxemon");
export const START_MAP = "spyder_bedroom";
/** Upstream loads this file on every campaign map, next to the map's own events. */
export const SCENARIO = "spyder";

export interface GameEvent {
  name: string;
  /** Where upstream keeps it: "tmx", "yaml" or "init". Ours is always "yaml". */
  source: string;
  box: [number, number, number, number];
  conditions: string[];
  actions: string[];
}

export interface CampaignMap {
  slug: string;
  tiled: TiledMap;
  tileProps: Map<string, Props>;
  events: GameEvent[];
  /** Extra blocked boxes from the map's yaml. */
  collisions: Props[];
  /** Maps you can teleport to from here. */
  exits: string[];
}

interface YamlEvent {
  conditions?: string[];
  actions?: string[];
  behav?: string | string[];
  type?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}
interface YamlMap {
  events?: Record<string, YamlEvent>;
  collisions?: Props[];
}

/** One space after the name, none around commas, no trailing empty arguments. */
function tidy(text: string): string {
  const [head, ...rest] = text.trim().split(/\s+/);
  const parts = head === "is" || head === "not" ? [head, rest.shift() ?? ""] : [head];
  const args = rest
    .join(" ")
    .split(",")
    .map((a) => a.trim());
  while (args.length && args[args.length - 1] === "") args.pop();
  return [...parts, args.join(",")].join(" ").trim();
}

/** `talk npc` is short for "face the character and press the button". */
function expand(behav: string[], conditions: string[], actions: string[]) {
  const out = { conditions: conditions.map(tidy), actions: actions.map(tidy) };
  for (const b of behav) {
    const [kind, npc] = b.trim().split(/\s+/);
    if (kind !== "talk") throw new Error(`unknown behaviour: ${b}`);
    out.conditions.unshift(`is char_facing_char player,${npc}`, "is button_pressed INTERACT");
    out.actions.unshift(`char_face ${npc},player`);
  }
  return out;
}

export function yamlEvents(path: string): { events: GameEvent[]; collisions: Props[] } {
  const data = (parse(readFileSync(path, "utf8")) ?? {}) as YamlMap;
  const events = Object.entries(data.events ?? {}).map(([name, e]) => ({
    name,
    source: e.type === "init" ? "init" : "yaml",
    box: [e.x ?? 0, e.y ?? 0, e.width ?? 1, e.height ?? 1] as GameEvent["box"],
    ...expand([e.behav ?? []].flat(), e.conditions ?? [], e.actions ?? []),
  }));
  return { events, collisions: data.collisions ?? [] };
}

function numbered(props: Props, prefix: string): string[] {
  return Object.keys(props)
    .filter((k) => k.startsWith(prefix))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((k) => props[k]);
}

export function tmxEvents(map: TiledMap): GameEvent[] {
  return map.objects
    .filter((o) => o.type === "event" || o.type === "init")
    .map((o) => ({
      name: o.name,
      source: o.type === "init" ? "init" : "tmx",
      box: [o.x, o.y, o.width, o.height].map((v) => Math.trunc(v / 16)) as GameEvent["box"],
      ...expand(numbered(o.props, "behav"), numbered(o.props, "cond"), numbered(o.props, "act")),
    }));
}

/** Text after the action or condition name, split on commas. */
export function argsOf(text: string): string[] {
  const body = text.replace(/^(is|not) /, "");
  const at = body.indexOf(" ");
  return at < 0 ? [] : body.slice(at + 1).split(",");
}

export function nameOf(text: string): string {
  return text.replace(/^(is|not) /, "").split(" ")[0];
}

export function readCampaignMap(slug: string, cache: Map<string, Map<string, Props>>): CampaignMap {
  const tmx = join(MOD, "maps", `${slug}.tmx`);
  const tiled = readMap(tmx);
  const own = join(MOD, "maps", `${slug}.yaml`);
  const extra = existsSync(own) ? yamlEvents(own) : { events: [], collisions: [] };
  const events = [...tmxEvents(tiled), ...extra.events];
  const exits = events
    .flatMap((e) => e.actions)
    .flatMap((a) => [...a.matchAll(/([\w-]+)\.tmx/g)].map((m) => m[1]));
  return {
    slug,
    tiled,
    tileProps: readTileProps(tmx, cache),
    events,
    collisions: extra.collisions,
    exits: [...new Set(exits)],
  };
}

/** Every map you can get to from the campaign's first map, nearest first. */
export function reachableMaps(): CampaignMap[] {
  const cache = new Map<string, Map<string, Props>>();
  const seen = new Set([START_MAP]);
  const out: CampaignMap[] = [];
  const queue = [START_MAP];
  for (let slug = queue.shift(); slug; slug = queue.shift()) {
    const map = readCampaignMap(slug, cache);
    out.push(map);
    for (const next of map.exits) {
      if (!seen.has(next) && existsSync(join(MOD, "maps", `${next}.tmx`))) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return out;
}

export function scenarioEvents(): GameEvent[] {
  return yamlEvents(join(MOD, "maps", `${SCENARIO}.yaml`)).events;
}

/**
 * Characters with definitions that differ. Upstream uses the file it reads last, in the order of
 * the disk. Our choice: five of the six files and the running game show the shop assistant so.
 */
const CHOSEN_FILES: Record<string, string> = {
  spyder_shopassistant: "spyder_paper_town_npcs.yaml",
};

/**
 * All records of a db folder by slug. A file holds one record or a list.
 * If a slug is there twice, the last file by name wins, except for CHOSEN_FILES.
 */
export function readDb<T extends { slug: string }>(folder: string): Map<string, T> {
  const out = new Map<string, T>();
  const dir = join(MOD, "db", folder);
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith(".yaml"))
    .sort()) {
    const data = parse(readFileSync(join(dir, file), "utf8")) as T | T[] | null;
    for (const record of [data ?? []].flat() as T[]) {
      const chosen = CHOSEN_FILES[record.slug];
      if (record.slug && (!chosen || chosen === file)) out.set(record.slug, record);
    }
  }
  return out;
}
