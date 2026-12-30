/** Reads Tiled maps (.tmx or .json) and tilesets (.tsx) into one plain shape. */
import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { inflateSync } from "node:zlib";

export type Props = Record<string, string>;

export interface Xml {
  tag: string;
  attrs: Props;
  children: Xml[];
  text: string;
}

export interface MapObject {
  /** Name of the object layer it is on. */
  group: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  props: Props;
  /** Absolute pixel points of an open line. Unset for rectangles. */
  line?: [number, number][];
}

export interface TileLayer {
  name: string;
  visible: boolean;
  /** One entry per cell: "<tileset>:<local id>", or "" when empty. */
  cells: string[];
}

export interface TiledMap {
  width: number;
  height: number;
  props: Props;
  layers: TileLayer[];
  objects: MapObject[];
}

const FLIP_BITS = 0x1fffffff;

function unescapeXml(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/** Enough XML for Tiled files: elements, attributes and text. */
export function parseXml(source: string): Xml {
  const root: Xml = { tag: "", attrs: {}, children: [], text: "" };
  const stack = [root];
  const token =
    /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(\/?)([\w:-]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g;
  for (const m of source.matchAll(token)) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) top.text += unescapeXml(m[5]);
    else if (m[2] === undefined) continue;
    else if (m[1]) stack.pop();
    else {
      const attrs: Props = {};
      for (const a of m[3].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]] = unescapeXml(a[2]);
      const node: Xml = { tag: m[2], attrs, children: [], text: "" };
      top.children.push(node);
      if (!m[4]) stack.push(node);
    }
  }
  return root.children[0];
}

export function childrenOf(node: Xml, tag: string): Xml[] {
  return node.children.filter((c) => c.tag === tag);
}

export function propsOf(node: Xml): Props {
  const out: Props = {};
  for (const list of childrenOf(node, "properties")) {
    for (const p of childrenOf(list, "property")) {
      out[p.attrs.name] = p.attrs.value ?? p.text;
    }
  }
  return out;
}

function cellNamer(tilesets: { firstgid: number; name: string }[]) {
  const sorted = [...tilesets].sort((a, b) => b.firstgid - a.firstgid);
  return (raw: number): string => {
    const gid = (raw & FLIP_BITS) >>> 0;
    if (gid === 0) return "";
    const set = sorted.find((t) => t.firstgid <= gid);
    return set ? `${set.name}:${gid - set.firstgid}` : `?:${gid}`;
  };
}

function tilesetName(source: string): string {
  return basename(source).replace(/\.(tsx|json)$/, "");
}

function readTmx(path: string): TiledMap {
  const root = parseXml(readFileSync(path, "utf8"));
  const name = cellNamer(
    childrenOf(root, "tileset").map((t) => ({
      firstgid: Number(t.attrs.firstgid),
      name: t.attrs.source ? tilesetName(t.attrs.source) : t.attrs.name,
    })),
  );
  const layers = childrenOf(root, "layer").map((layer) => {
    const data = childrenOf(layer, "data")[0];
    if (data.attrs.encoding !== "base64" || data.attrs.compression !== "zlib") {
      throw new Error(`${path}: unsupported layer encoding ${JSON.stringify(data.attrs)}`);
    }
    const bytes = inflateSync(Buffer.from(data.text.trim(), "base64"));
    const cells: string[] = [];
    for (let i = 0; i < bytes.length; i += 4) cells.push(name(bytes.readUInt32LE(i)));
    return { name: layer.attrs.name, visible: layer.attrs.visible !== "0", cells };
  });
  const objects = childrenOf(root, "objectgroup").flatMap((group) =>
    childrenOf(group, "object").map((o) => {
      const x = Number(o.attrs.x ?? 0);
      const y = Number(o.attrs.y ?? 0);
      const line = childrenOf(o, "polyline")[0];
      const object: MapObject = {
        group: group.attrs.name ?? "",
        name: o.attrs.name ?? "",
        type: o.attrs.type ?? o.attrs.class ?? "",
        x,
        y,
        width: Number(o.attrs.width ?? 0),
        height: Number(o.attrs.height ?? 0),
        props: propsOf(o),
      };
      if (line) {
        object.line = line.attrs.points.split(" ").map((p) => {
          const [px, py] = p.split(",").map(Number);
          return [x + px, y + py];
        });
      }
      return object;
    }),
  );
  return {
    width: Number(root.attrs.width),
    height: Number(root.attrs.height),
    props: propsOf(root),
    layers,
    objects,
  };
}

interface JsonProp {
  name: string;
  value: unknown;
}
interface JsonObject {
  name: string;
  type?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties?: JsonProp[];
  polyline?: { x: number; y: number }[];
}
interface JsonMap {
  width: number;
  height: number;
  properties?: JsonProp[];
  tilesets: { firstgid: number; name?: string; source?: string }[];
  layers: {
    name: string;
    type: string;
    visible: boolean;
    data?: number[] | string;
    objects?: JsonObject[];
  }[];
}

function jsonProps(list: JsonProp[] | undefined): Props {
  return Object.fromEntries((list ?? []).map((p) => [p.name, String(p.value)]));
}

function readJson(path: string): TiledMap {
  const map = JSON.parse(readFileSync(path, "utf8")) as JsonMap;
  const name = cellNamer(
    map.tilesets.map((t) => ({
      firstgid: t.firstgid,
      name: t.name ?? tilesetName(t.source ?? ""),
    })),
  );
  const layers = map.layers
    .filter((l) => l.type === "tilelayer")
    .map((l) => {
      let gids = l.data as number[];
      if (typeof l.data === "string") {
        const raw = Buffer.from(l.data, "base64");
        const bytes = raw[0] === 0x78 ? inflateSync(raw) : raw;
        gids = [];
        for (let i = 0; i < bytes.length; i += 4) gids.push(bytes.readUInt32LE(i));
      }
      return { name: l.name, visible: l.visible, cells: gids.map(name) };
    });
  const objects = map.layers
    .flatMap((l) => (l.objects ?? []).map((o) => ({ ...o, group: l.name })))
    .map((o) => ({
      group: o.group,
      name: o.name,
      type: o.type ?? "",
      x: o.x,
      y: o.y,
      width: o.width,
      height: o.height,
      props: jsonProps(o.properties),
      ...(o.polyline
        ? { line: o.polyline.map((p): [number, number] => [o.x + p.x, o.y + p.y]) }
        : {}),
    }));
  return {
    width: map.width,
    height: map.height,
    props: jsonProps(map.properties),
    layers,
    objects,
  };
}

export function readMap(path: string): TiledMap {
  return path.endsWith(".tmx") ? readTmx(path) : readJson(path);
}

/** Tile properties of every tileset a .tmx map uses, keyed like a layer cell. */
export function readTileProps(tmxPath: string, cache: Map<string, Map<string, Props>>) {
  const out = new Map<string, Props>();
  const root = parseXml(readFileSync(tmxPath, "utf8"));
  for (const t of childrenOf(root, "tileset")) {
    // A tileset is a file of its own, or in rare maps part of the map.
    const path = t.attrs.source ? join(dirname(tmxPath), t.attrs.source) : tmxPath;
    const name = t.attrs.source ? tilesetName(path) : t.attrs.name;
    const cacheKey = `${path}#${name}`;
    let tiles = cache.get(cacheKey);
    if (!tiles) {
      tiles = new Map();
      const set = t.attrs.source ? parseXml(readFileSync(path, "utf8")) : t;
      for (const tile of childrenOf(set, "tile")) {
        const props = propsOf(tile);
        if (Object.keys(props).length) tiles.set(`${name}:${tile.attrs.id}`, props);
      }
      cache.set(cacheKey, tiles);
    }
    for (const [key, props] of tiles) out.set(key, props);
  }
  return out;
}
