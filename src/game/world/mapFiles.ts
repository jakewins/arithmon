import type { Game } from "phaser";
import { getMapEntry, isKnownMap, toMapKey } from "../data/maps";
import { characterArtOf, type ArtFile } from "../event/characterArt";
import { loadEventsFromTiled, loadEventsFromYaml, type TiledObject } from "../event/loader";
import type { EventDef } from "../event/types";
import { tilesetImage, type TiledMap } from "./collision";

/** Loads the files of a map. This goes on while scenes change, so a door can start it early. */

const ATTEMPTS = 3;
const RETRY_MS = 500;
/** Give up on a file when nothing of it arrives for this long. A slow file is no problem. */
const STALL_MS = 6000;

export interface LoadedMap {
  tiled: TiledMap;
  events: EventDef[];
}

const loadedMaps = new Map<string, LoadedMap>();
/** What loads now, by map key or texture. */
const loading = new Map<string, Promise<void>>();

export const tilemapKey = (mapKey: string) => `map-${mapKey}`;
export const tilesetTexture = (tileset: TiledMap["tilesets"][number]) =>
  `tileset-${tilesetImage(tileset)}`;

export function isMapLoaded(mapKey: string): boolean {
  return loadedMaps.has(mapKey);
}

export function getLoadedMap(mapKey: string): LoadedMap {
  const map = loadedMaps.get(mapKey);
  if (!map) throw new Error(`The map "${mapKey}" is not loaded`);
  return map;
}

/** Fails if there is no such map, or if a file it needs does not arrive. Call it again to retry. */
export function loadMap(game: Game, mapKey: string): Promise<void> {
  if (isMapLoaded(mapKey)) return Promise.resolve();
  return shareLoading(mapKey, async () => {
    const { hasEventsFile } = getMapEntry(mapKey);
    const [tiled, fileEvents] = await Promise.all([
      loadFile(`assets/maps/${mapKey}.json`, toTiledMap),
      hasEventsFile ? loadFile(`assets/events/${mapKey}.yaml`, toEvents) : undefined,
    ]);
    const objects = tiled.layers.flatMap((layer) => layer.objects ?? []) as TiledObject[];
    const events = fileEvents ?? loadEventsFromTiled(objects, tiled.tilewidth);

    const tilesets = tiled.tilesets.map((tileset) => ({
      texture: tilesetTexture(tileset),
      path: `assets/maps/${tilesetImage(tileset)}`,
    }));
    await Promise.all([
      ...tilesets.map((file) => loadTexture(game, file)),
      // The map can do without a character's picture. The actions that show it try again.
      ...characterArtOf(events).map((file) => loadTexture(game, file).catch(console.warn)),
    ]);
    // 1 is Phaser's Tilemaps.Formats.TILED_JSON.
    game.cache.tilemap.add(tilemapKey(mapKey), { format: 1, data: tiled });
    loadedMaps.set(mapKey, { tiled, events });
  });
}

/** The maps that these events can take the player to. */
export function mapsInEvents(events: EventDef[]): string[] {
  const actions = events.flatMap((event) => event.actions);
  const names = actions.flatMap(({ type, args }) =>
    type === "transition_teleport" ? [toMapKey(args[1] ?? "")] : [],
  );
  return [...new Set(names)].filter(isKnownMap);
}

let neighborRuns = 0;

/** Loads the maps behind the doors, one after the other. A new call takes the place of the last. */
export async function loadNeighbors(game: Game, events: EventDef[]): Promise<void> {
  const run = ++neighborRuns;
  for (const mapKey of mapsInEvents(events)) {
    if (run !== neighborRuns) return;
    // A failure does not matter yet: the door tries again.
    await loadMap(game, mapKey).catch(() => {});
  }
}

function shareLoading(key: string, load: () => Promise<void>): Promise<void> {
  const current = loading.get(key);
  if (current) return current;
  const started = load().finally(() => loading.delete(key));
  loading.set(key, started);
  return started;
}

function loadTexture(game: Game, { texture, path, frame }: ArtFile): Promise<void> {
  if (game.textures.exists(texture)) return Promise.resolve();
  return shareLoading(texture, async () => {
    const image = await loadFile(path, toImage);
    // A scene's own loader can be first.
    if (game.textures.exists(texture)) return;
    if (frame) game.textures.addSpriteSheet(texture, image, frame);
    else game.textures.addImage(texture, image);
  });
}

async function toTiledMap(file: Blob): Promise<TiledMap> {
  return JSON.parse(await file.text()) as TiledMap;
}

async function toEvents(file: Blob): Promise<EventDef[]> {
  return loadEventsFromYaml(await file.text());
}

async function toImage(file: Blob): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(image.src);
  }
  return image;
}

/** Fetches and reads a file. What fails, in either, is tried again. */
async function loadFile<T>(path: string, read: (file: Blob) => Promise<T>): Promise<T> {
  let failure: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, RETRY_MS * (attempt - 1)));
    try {
      // The browser can have kept a bad copy.
      return await read(await fetchFile(path, attempt > 1 ? "reload" : "default"));
    } catch (error) {
      failure = error;
    }
  }
  throw new Error(`${path} did not load: ${failure}`);
}

async function fetchFile(path: string, cache: RequestCache): Promise<Blob> {
  const controller = new AbortController();
  const stop = () => controller.abort(new Error(`nothing arrived for ${STALL_MS / 1000} s`));
  let timer = setTimeout(stop, STALL_MS);
  try {
    const response = await fetch(path, { cache, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reader = response.body!.getReader();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      parts.push(part.value);
      clearTimeout(timer);
      timer = setTimeout(stop, STALL_MS);
    }
    return new Blob(parts);
  } finally {
    clearTimeout(timer);
  }
}
