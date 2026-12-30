import type { TiledMap } from "../world/collision";
import maps from "./maps.json";

/** What the game must know about a map before it loads its files. The rest is in the map's file. */
export interface MapEntry {
  /** The battle background until an event of the map sets another one. */
  environment: string;
  /** If not, the events are in the map file. */
  hasEventsFile: boolean;
}

/** The maps in public/assets, by key. scripts/list-maps.ts writes maps.json. Saves hold the keys. */
export const MAP_REGISTRY: Record<string, MapEntry> = maps;

export function isKnownMap(mapKey: string): boolean {
  return Object.prototype.hasOwnProperty.call(MAP_REGISTRY, mapKey);
}

export function getMapEntry(mapKey: string): MapEntry {
  if (!isKnownMap(mapKey)) throw new Error(`There is no map "${mapKey}"`);
  return MAP_REGISTRY[mapKey];
}

/** The key for a map file as events name it. Upstream mixes capitals, as in `spyder_routec.tmx`. */
export function toMapKey(fileName: string): string {
  const name = fileName.trim().replace(/\.tmx$/i, "");
  if (isKnownMap(name)) return name;
  const lower = name.toLowerCase();
  return Object.keys(MAP_REGISTRY).find((key) => key.toLowerCase() === lower) ?? name;
}

/** Upstream's `mods/map_types.yaml`. */
export const MAP_TYPES = ["notype", "town", "route", "clinic", "shop", "dungeon"];

/** What a map file says about its place in the world. */
export interface MapProperties {
  /** Upstream's name, such as `route2`. Our key has a prefix. */
  slug: string;
  north: string;
  south: string;
  east: string;
  west: string;
  /** One of MAP_TYPES. */
  type: string;
  inside: boolean;
}

export function readMapProperties({
  properties = [],
}: Pick<TiledMap, "properties">): MapProperties {
  const text = (name: string) => String(properties.find((p) => p.name === name)?.value ?? "");
  const type = text("map_type");
  return {
    slug: text("slug"),
    north: text("north"),
    south: text("south"),
    east: text("east"),
    west: text("west"),
    type: MAP_TYPES.includes(type) ? type : "notype",
    inside: text("inside") === "true",
  };
}
