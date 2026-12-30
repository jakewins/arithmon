import type { Game } from "phaser";
import { MAP_REGISTRY, getMapEntry, isKnownMap, toMapKey } from "../data/maps";
import { allCharacterArt, characterArtOf, type ArtFile } from "../event/characterArt";
import { loadEventsFromTiled, loadEventsFromYaml, type TiledObject } from "../event/loader";
import type { EventDef } from "../event/types";
import { CAMPAIGN, LOADED_BY_EVENTS, readyCampaignEvents } from "../event/campaignEvents";
import { tilesetImage, type TiledMap } from "./collision";
import { dropFile, isFileKept, loadFile, tryFile, wait } from "./files";

/** Loads the files of a map. This goes on while scenes change, so a door can start it early. */

/** The pause after a file that failed ahead of time, the first time and later. */
const FAILED_PAUSE_MS = 2000;
const FAILED_AGAIN_PAUSE_MS = 30000;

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

const tiledPath = (mapKey: string) => `assets/maps/${mapKey}.json`;
const eventsPath = (mapKey: string) => `assets/events/${mapKey}.yaml`;

export function isMapLoaded(mapKey: string): boolean {
  return loadedMaps.has(mapKey);
}

export function getLoadedMap(mapKey: string): LoadedMap {
  const map = loadedMaps.get(mapKey);
  if (!map) throw new Error(`The map "${mapKey}" is not loaded`);
  return map;
}

/**
 * For a map that the player goes to: what loads ahead makes way.
 * Fails if there is no such map, or if a file it needs does not arrive. Call it again to retry.
 */
export function loadMap(game: Game, mapKey: string): Promise<void> {
  stopLoadingAhead();
  return loadMapFiles(game, mapKey);
}

function loadMapFiles(game: Game, mapKey: string): Promise<void> {
  if (isMapLoaded(mapKey)) return Promise.resolve();
  return shareLoading(mapKey, async () => {
    const { hasEventsFile } = getMapEntry(mapKey);
    const [tiled, fileEvents] = await Promise.all([
      loadFile(tiledPath(mapKey), toTiledMap),
      hasEventsFile ? loadFile(eventsPath(mapKey), toEvents) : undefined,
    ]);
    const objects = tiled.layers.flatMap((layer) => layer.objects ?? []) as TiledObject[];
    const ownEvents = fileEvents ?? loadEventsFromTiled(objects, tiled.tilewidth);
    const scenario = tiled.properties?.find((p) => p.name === "scenario")?.value;
    const events =
      scenario === CAMPAIGN ? [...ownEvents, ...(await loadCampaignEvents(game))] : ownEvents;

    await Promise.all([
      ...tilesetArt(tiled).map((file) => loadTexture(game, file)),
      // The map can do without a character's picture. The actions that show it try again.
      ...characterArtOf(events).map((file) => loadTexture(game, file).catch(console.warn)),
    ]);
    // 1 is Phaser's Tilemaps.Formats.TILED_JSON.
    game.cache.tilemap.add(tilemapKey(mapKey), { format: 1, data: tiled });
    loadedMaps.set(mapKey, { tiled, events });
    dropFile(tiledPath(mapKey));
    dropFile(eventsPath(mapKey));
  });
}

/** Puts a file where the action `load_yaml` looks for it. */
async function loadForEvents(game: Game, name: string): Promise<void> {
  const text = await loadFile(eventsPath(name), (file) => file.text());
  game.cache.text.add(`events-${name}`, text);
}

let campaignEvents: Promise<EventDef[]> | undefined;

/** Loads the campaign's files once. After a failure the next map tries again. */
function loadCampaignEvents(game: Game): Promise<EventDef[]> {
  campaignEvents ??= Promise.all([
    loadFile(eventsPath(CAMPAIGN), toEvents),
    ...LOADED_BY_EVENTS.map((name) => loadForEvents(game, name)),
  ])
    .then(([events]) => readyCampaignEvents(events))
    .catch((error) => {
      campaignEvents = undefined;
      throw error;
    });
  return campaignEvents;
}

function tilesetArt(tiled: TiledMap): ArtFile[] {
  return tiled.tilesets.map((tileset) => ({
    texture: tilesetTexture(tileset),
    path: `assets/maps/${tilesetImage(tileset)}`,
  }));
}

/** The maps that these events can take the player to. */
export function mapsInEvents(events: EventDef[]): string[] {
  const actions = events.flatMap((event) => event.actions);
  const names = actions.flatMap(({ type, args }) =>
    type === "transition_teleport" ? [toMapKey(args[1] ?? "")] : [],
  );
  return [...new Set(names)].filter(isKnownMap);
}

let ahead = new AbortController();

/** Leaves the line free for what the player waits for. `loadAhead` goes on where this stopped. */
export function stopLoadingAhead(): void {
  ahead.abort();
}

/**
 * Loads the maps behind the doors, then the files of all other maps, one by one.
 *
 * Without those, a page that is open during a deploy gets maps and events that are newer than its
 * code. An event with an action that it lacks stops half way, and can leave the player locked.
 */
export async function loadAhead(game: Game, events: EventDef[]): Promise<void> {
  stopLoadingAhead();
  ahead = new AbortController();
  const { signal } = ahead;
  for (const mapKey of mapsInEvents(events)) {
    if (signal.aborted) return;
    // A failure does not matter yet: the door tries again.
    await loadMapFiles(game, mapKey).catch(() => {});
  }
  await loadAllFiles(game, signal);
}

interface AheadFile {
  path: string;
  isHere: boolean;
  load: (options: RequestInit) => Promise<unknown>;
}

/** How often each file failed. */
const failures = new Map<string, number>();
/** The tilesets of the map files that we read, by path. */
const knownTilesets = new Map<string, ArtFile>();

/** Goes on until every file is here. One that fails has its next turn after all the others. */
async function loadAllFiles(game: Game, signal: AbortSignal): Promise<void> {
  const failuresOf = ({ path }: AheadFile) => failures.get(path) ?? 0;
  while (!signal.aborted) {
    const missing = filesAhead(game).filter((file) => !file.isHere);
    if (missing.length === 0) return;
    const next = missing.reduce((a, b) => (failuresOf(b) < failuresOf(a) ? b : a));
    try {
      await next.load({ signal, priority: "low" });
    } catch {
      if (signal.aborted) return;
      const pause = failuresOf(next) ? FAILED_AGAIN_PAUSE_MS : FAILED_PAUSE_MS;
      failures.set(next.path, failuresOf(next) + 1);
      await wait(pause);
    }
  }
}

/** The maps first, because only their events can lock the player. They also name the tilesets. */
function filesAhead(game: Game): AheadFile[] {
  const keep = async () => {};
  const maps = Object.entries(MAP_REGISTRY).flatMap(([mapKey, { hasEventsFile }]) => {
    const tiled = tiledPath(mapKey);
    const events = eventsPath(mapKey);
    const isHere = (path: string) => isMapLoaded(mapKey) || isFileKept(path);
    return [
      { path: tiled, isHere: isHere(tiled), load: tryFile.bind(null, tiled, toTiledMap) },
      // Not parsed until the player goes there: that takes the longest.
      {
        path: events,
        isHere: !hasEventsFile || isHere(events),
        load: tryFile.bind(null, events, keep),
      },
    ];
  });
  const tilesets = [...knownTilesets.values()].map(({ texture, path }) => ({
    path,
    isHere: game.textures.exists(texture) || isFileKept(path),
    load: tryFile.bind(null, path, keep),
  }));
  const characters = allCharacterArt().map((art) => ({
    path: art.path,
    isHere: game.textures.exists(art.texture),
    load: async (options: RequestInit) =>
      addTexture(game, art, await tryFile(art.path, toImage, options)),
  }));
  return [...maps, ...tilesets, ...characters];
}

function shareLoading(key: string, load: () => Promise<void>): Promise<void> {
  const current = loading.get(key);
  if (current) return current;
  const started = load().finally(() => loading.delete(key));
  loading.set(key, started);
  return started;
}

function loadTexture(game: Game, art: ArtFile): Promise<void> {
  if (game.textures.exists(art.texture)) return Promise.resolve();
  return shareLoading(art.texture, async () =>
    addTexture(game, art, await loadFile(art.path, toImage)),
  );
}

function addTexture(game: Game, { texture, path, frame }: ArtFile, image: HTMLImageElement): void {
  dropFile(path);
  // A scene's own loader can be first.
  if (game.textures.exists(texture)) return;
  if (frame) game.textures.addSpriteSheet(texture, image, frame);
  else game.textures.addImage(texture, image);
}

async function toTiledMap(file: Blob): Promise<TiledMap> {
  const tiled = JSON.parse(await file.text()) as TiledMap;
  for (const art of tilesetArt(tiled)) knownTilesets.set(art.path, art);
  return tiled;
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
