/**
 * Which steps a player may take on a map with no characters on it, once by
 * upstream's rules (tuxemon/map/loader.py, tuxemon/movement.py) and once by
 * ours (OverworldScene). Comparing the two finds traps and blocked doors.
 */
import type { MapObject, Props, TiledMap } from "./tiled";

export type Dir = "up" | "down" | "left" | "right";
export const DIRS: Record<Dir, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const ALL = Object.keys(DIRS) as Dir[];
const REGION_KEYS = ["enter_from", "exit_from", "endure", "key"];
const TILE = 16;

interface Region {
  enter: Dir[];
  exit: Dir[];
  endure: Dir[];
}

/** Directions you can leave each tile in, keyed "x,y". No entry: cannot leave. */
export type Steps = Map<string, Dir[]>;

function dirs(value: string | undefined): Dir[] {
  return (value ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter((d): d is Dir => d in DIRS);
}

/** Null when the properties say nothing about movement. */
function region(props: Props): Region | null {
  if (!Object.keys(props).some((k) => REGION_KEYS.includes(k))) return null;
  if (props.key === "slide") return { enter: ALL, exit: ALL, endure: ALL };
  const exit = dirs(props.exit_from);
  let enter = dirs(props.enter_from);
  if (exit.length && !enter.length) enter = ALL.filter((d) => !exit.includes(d));
  return { enter, exit, endure: dirs(props.endure) };
}

function snap(value: number): number {
  return Math.round(value / TILE);
}

/** Tiles on both sides of an open line, with the direction the line blocks. */
function wallSteps(line: [number, number][]): string[] {
  const out: string[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]]
      .map(([x, y]): [number, number] => [snap(x), snap(y)])
      .sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    if (a[0] === b[0]) {
      for (let y = a[1]; y < b[1]; y++) out.push(`${a[0]},${y},left`, `${a[0] - 1},${y},right`);
    } else {
      for (let x = a[0]; x < b[0]; x++) out.push(`${x},${a[1]},up`, `${x},${a[1] - 1},down`);
    }
  }
  return out;
}

export function upstreamSteps(map: TiledMap, tileProps: Map<string, Props>, extra: Props[]): Steps {
  const regions = new Map<string, Region | null>();
  const unwalkable = new Set<string>();
  const walls = new Set<string>();
  for (const layer of map.layers) {
    if (!layer.visible) continue;
    layer.cells.forEach((cell, i) => {
      const props = tileProps.get(cell);
      if (!props) return;
      const key = `${i % map.width},${Math.floor(i / map.width)}`;
      const found = region(props);
      if (found) regions.set(key, found);
      for (const surface of ["surfable", "walkable", "climbable"]) {
        if (props[surface] !== undefined && Number(props[surface]) === 0) unwalkable.add(key);
      }
    });
  }
  for (const o of map.objects) {
    if (!o.type.toLowerCase().startsWith("collision")) continue;
    if (o.line) for (const w of wallSteps(o.line)) walls.add(w);
    else {
      for (let y = snap(o.y); y < snap(o.y + o.height); y++) {
        for (let x = snap(o.x); x < snap(o.x + o.width); x++) {
          regions.set(`${x},${y}`, region(o.props));
        }
      }
    }
  }
  for (const box of extra) {
    const [x0, y0] = [Number(box.x ?? 0), Number(box.y ?? 0)];
    for (let y = y0; y < y0 + Number(box.height ?? 1); y++) {
      for (let x = x0; x < x0 + Number(box.width ?? 1); x++) regions.set(`${x},${y}`, null);
    }
  }
  return buildSteps(map, (x, y, d) => {
    const here = regions.get(`${x},${y}`);
    // A tile with one endure direction pushes you on; more keep your facing.
    const exits = here ? [...here.exit, ...(here.endure.length === 1 ? here.endure : [])] : [];
    if (here?.endure.length && here.endure.length > 1) exits.push(d);
    if (exits.length && !exits.includes(d)) return false;
    if (walls.has(`${x},${y},${d}`)) return false;
    const next = `${x + DIRS[d][0]},${y + DIRS[d][1]}`;
    if (!regions.has(next)) return !unwalkable.has(next);
    const target = regions.get(next);
    return !!target && target.enter.includes(OPPOSITE[d]);
  });
}

function buildSteps(map: TiledMap, allowed: (x: number, y: number, d: Dir) => boolean): Steps {
  const out: Steps = new Map();
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const open = ALL.filter((d) => {
        const [nx, ny] = [x + DIRS[d][0], y + DIRS[d][1]];
        return nx >= 0 && ny >= 0 && nx < map.width && ny < map.height && allowed(x, y, d);
      });
      if (open.length) out.set(`${x},${y}`, open);
    }
  }
  return out;
}

export interface OurTiles {
  blocked: Map<string, Set<number>>;
  directional: Map<string, Map<number, { enter_from?: string[]; exit_from?: string[] }>>;
}

/** Mirrors OverworldScene.create and isDirectionBlocked. Keep it in step with them. */
export function ourSteps(map: TiledMap, tiles: OurTiles): Steps {
  const blocked = new Set<string>();
  const directional = new Map<string, { enter_from?: string[]; exit_from?: string[] }>();
  const both = (a?: string[], b?: string[]) => (a && b ? a.filter((d) => b.includes(d)) : (a ?? b));
  for (const layer of map.layers) {
    layer.cells.forEach((cell, i) => {
      if (!cell) return;
      const split = cell.lastIndexOf(":");
      const [set, id] = [cell.slice(0, split), Number(cell.slice(split + 1))];
      const key = `${i % map.width},${Math.floor(i / map.width)}`;
      if (tiles.blocked.get(set)?.has(id)) blocked.add(key);
      const rule = tiles.directional.get(set)?.get(id);
      if (!rule) return;
      const old = directional.get(key);
      directional.set(key, {
        enter_from: both(old?.enter_from, rule.enter_from),
        exit_from: both(old?.exit_from, rule.exit_from),
      });
    });
  }
  const approach = new Set<string>();
  for (const key of directional.keys()) {
    const [x, y] = key.split(",").map(Number);
    for (const [dx, dy] of Object.values(DIRS)) {
      const near = `${x + dx},${y + dy}`;
      if (!directional.has(near)) approach.add(near);
    }
  }
  for (const o of map.objects.filter(isOurCollision)) {
    for (let y = Math.floor(o.y / TILE); y < Math.ceil((o.y + o.height) / TILE); y++) {
      for (let x = Math.floor(o.x / TILE); x < Math.ceil((o.x + o.width) / TILE); x++) {
        const key = `${x},${y}`;
        if (!approach.has(key) && !directional.has(key)) blocked.add(key);
      }
    }
  }
  return buildSteps(map, (x, y, d) => {
    const next = `${x + DIRS[d][0]},${y + DIRS[d][1]}`;
    const [here, there] = [directional.get(`${x},${y}`), directional.get(next)];
    if (here?.exit_from && !here.exit_from.includes(d)) return false;
    if (there?.enter_from && !there.enter_from.includes(OPPOSITE[d])) return false;
    return !blocked.has(next);
  });
}

function isOurCollision(o: MapObject): boolean {
  return o.group === "Collisions" && !o.line;
}

export function reach(steps: Steps, from: string[]): Set<string> {
  const seen = new Set(from);
  const queue = [...from];
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    const [x, y] = at.split(",").map(Number);
    for (const d of steps.get(at) ?? []) {
      const next = `${x + DIRS[d][0]},${y + DIRS[d][1]}`;
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

/** Reachable tiles from which none of the goals can be reached. */
export function traps(steps: Steps, reachable: Set<string>, goals: string[]): string[] {
  const reverse = new Map<string, string[]>();
  for (const at of reachable) {
    const [x, y] = at.split(",").map(Number);
    for (const d of steps.get(at) ?? []) {
      const next = `${x + DIRS[d][0]},${y + DIRS[d][1]}`;
      reverse.set(next, [...(reverse.get(next) ?? []), at]);
    }
  }
  const safe = new Set(goals.filter((g) => reachable.has(g)));
  const queue = [...safe];
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    for (const prev of reverse.get(at) ?? []) {
      if (!safe.has(prev)) {
        safe.add(prev);
        queue.push(prev);
      }
    }
  }
  return [...reachable].filter((t) => !safe.has(t));
}
