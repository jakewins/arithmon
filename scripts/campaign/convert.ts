/** Makes a Tiled JSON map and one list of events from upstream's .tmx and .yaml of a map. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { inflateSync } from "node:zlib";
import { parse } from "yaml";
import type { TileBox } from "./closedTiles";
import { childrenOf, parseXml, propsOf, readMap, type Props, type Xml } from "./tiled";

const TILE = 16;

/** By event name: why it stays out, the story that puts it back, if any, and what is there instead. */
export type LeftOut = Record<
  string,
  { because: string; story?: string; instead?: Record<string, YamlEvent> }
>;

/** An event as upstream writes it in yaml. */
interface YamlEvent {
  type?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  behav?: string[];
  conditions?: string[];
  actions?: string[];
}

interface UpstreamYaml {
  events?: Record<string, YamlEvent>;
  collisions?: Partial<TileBox>[];
}

const readYaml = (path: string): UpstreamYaml =>
  existsSync(path) ? ((parse(readFileSync(path, "utf8")) ?? {}) as UpstreamYaml) : {};

const propertyList = (props: Props) =>
  Object.entries(props).map(([name, value]) => ({ name, type: "string", value }));

/** The tile numbers with their flip bits, as Tiled writes them to JSON. */
function layerData(layer: Xml): number[] {
  const [data] = childrenOf(layer, "data");
  const { encoding, compression } = data.attrs;
  if (encoding !== "base64" || compression !== "zlib") {
    throw new Error(`layer ${layer.attrs.name}: cannot read ${encoding}, ${compression}`);
  }
  const bytes = inflateSync(Buffer.from(data.text.trim(), "base64"));
  return Array.from({ length: bytes.length / 4 }, (_, i) => bytes.readUInt32LE(4 * i));
}

/** A tileset of the map with its image. Of the tiles it keeps the animations: they are all we use. */
function convertTileset(ref: Xml, tmxPath: string, used: Set<number>) {
  const path = ref.attrs.source ? join(dirname(tmxPath), ref.attrs.source) : tmxPath;
  const set = ref.attrs.source ? parseXml(readFileSync(path, "utf8")) : ref;
  const [image] = childrenOf(set, "image");
  const firstgid = Number(ref.attrs.firstgid);
  const tiles = childrenOf(set, "tile").flatMap((tile) => {
    const [animation] = childrenOf(tile, "animation");
    if (!animation || !used.has(firstgid + Number(tile.attrs.id))) return [];
    const frames = childrenOf(animation, "frame").map(({ attrs }) => ({
      duration: Number(attrs.duration),
      tileid: Number(attrs.tileid),
    }));
    return [{ animation: frames, id: Number(tile.attrs.id) }];
  });
  const tileset = {
    columns: Number(set.attrs.columns),
    firstgid,
    image: image.attrs.source.split("/").pop()!,
    imageheight: Number(image.attrs.height),
    imagewidth: Number(image.attrs.width),
    margin: Number(set.attrs.margin ?? 0),
    name: set.attrs.name,
    spacing: Number(set.attrs.spacing ?? 0),
    tilecount: Number(set.attrs.tilecount),
    tileheight: Number(set.attrs.tileheight),
    tilewidth: Number(set.attrs.tilewidth),
    ...(tiles.length ? { tiles } : {}),
  };
  return { tileset, image: join(dirname(path), image.attrs.source) };
}

/** The walls and closed areas that are drawn on the map, those from its yaml file, and `closed`. */
function collisionObjects(tmxPath: string, yamlPath: string, closed: TileBox[]) {
  const drawn = readMap(tmxPath)
    .objects.filter(({ type }) => type.toLowerCase().startsWith("collision"))
    .map(({ name, type, x, y, width, height, props, line }) => ({
      ...{ name, type, x, y, width, height },
      ...(Object.keys(props).length ? { properties: propertyList(props) } : {}),
      ...(line ? { polyline: line.map(([px, py]) => ({ x: px - x, y: py - y })) } : {}),
    }));
  const listed = [...(readYaml(yamlPath).collisions ?? []), ...closed].map((box) => ({
    name: "",
    type: "collision",
    x: (box.x ?? 0) * TILE,
    y: (box.y ?? 0) * TILE,
    width: (box.width ?? 1) * TILE,
    height: (box.height ?? 1) * TILE,
  }));
  return [...drawn, ...listed].map((object, i) => ({ id: i + 1, ...object }));
}

/** `images` are the paths of the tileset images at upstream. `closed` are tiles that only we close. */
export function convertMap(tmxPath: string, yamlPath: string, closed: TileBox[] = []) {
  const root = parseXml(readFileSync(tmxPath, "utf8"));
  const [width, height] = [Number(root.attrs.width), Number(root.attrs.height)];
  const layers = childrenOf(root, "layer").map((layer) => ({
    data: layerData(layer),
    ...{ height, name: layer.attrs.name, opacity: Number(layer.attrs.opacity ?? 1) },
    ...{ type: "tilelayer", visible: layer.attrs.visible !== "0", width, x: 0, y: 0 },
  }));
  const used = new Set(layers.flatMap(({ data }) => data.map((id) => id & 0x1fffffff)));
  const sets = childrenOf(root, "tileset").map((ref) => convertTileset(ref, tmxPath, used));
  const collisions = {
    ...{ name: "Collisions", type: "objectgroup", opacity: 1, visible: true, x: 0, y: 0 },
    objects: collisionObjects(tmxPath, yamlPath, closed),
  };
  const map = {
    ...{ type: "map", version: "1.10", orientation: "orthogonal", renderorder: "right-down" },
    ...{ infinite: false, width, height, tilewidth: TILE, tileheight: TILE },
    properties: propertyList(propsOf(root)),
    tilesets: sets.map(({ tileset }) => tileset),
    layers: [...layers, collisions],
  };
  return { map, images: sets.map(({ image }) => image) };
}

/** `act1`, `act2`, ..., `act10` of a Tiled object, in the order of their numbers. */
function linesOf(props: Props, prefix: string): string[] {
  return Object.keys(props)
    .filter((key) => key.startsWith(prefix))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((key) => props[key]);
}

function drawnEvents(tmxPath: string): [string, YamlEvent][] {
  return readMap(tmxPath)
    .objects.filter(({ type }) => type === "event" || type === "init")
    .map((object) => {
      const [x, y, width, height] = [object.x, object.y, object.width, object.height].map((v) =>
        Math.trunc(v / TILE),
      );
      const [behav, conditions, actions] = ["behav", "cond", "act"].map((prefix) =>
        linesOf(object.props, prefix),
      );
      return [object.name, { type: object.type, x, y, width, height, behav, conditions, actions }];
    });
}

/**
 * The events of a map by name. Upstream repeats names: the second `Encounter` is `Encounter (2)`.
 * Fails if `leftOut` names an event that is not there.
 */
export function convertEvents(
  tmxPath: string,
  yamlPath: string,
  leftOut: LeftOut,
): Record<string, YamlEvent> {
  const events: Record<string, YamlEvent> = {};
  for (const [name, event] of [
    ...drawnEvents(tmxPath),
    ...Object.entries(readYaml(yamlPath).events ?? {}),
  ]) {
    let unique = name;
    for (let n = 2; unique in events; n++) unique = `${name} (${n})`;
    const { type, x, y, width, height, behav, conditions, actions } = event;
    events[unique] = {
      ...(type === "init" ? { type } : {}),
      ...(x === undefined && y === undefined ? {} : { x: x ?? 0, y: y ?? 0 }),
      ...((width ?? 1) !== 1 ? { width } : {}),
      ...((height ?? 1) !== 1 ? { height } : {}),
      ...(behav?.length ? { behav } : {}),
      conditions: conditions ?? [],
      actions: actions ?? [],
    };
  }
  for (const [name, { instead }] of Object.entries(leftOut)) {
    if (!(name in events)) throw new Error(`left-out-events.yaml names an unknown event: ${name}`);
    delete events[name];
    Object.assign(events, instead);
  }
  return events;
}
