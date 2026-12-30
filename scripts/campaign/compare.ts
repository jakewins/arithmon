/** Compares one upstream campaign map with our copy: tiles, events, doors and steps. */
import blockedTileSets, { directionalTileSets } from "../../src/game/data/blockedTiles";
import { ourMapKey, type OurMap } from "./ours";
import { argsOf, nameOf, type CampaignMap, type GameEvent } from "./upstream";
import { DIRS, ourSteps, reach, traps, upstreamSteps, type Dir, type Steps } from "./walk";

export type Status = "matches" | "differs" | "missing" | "unverified";

export interface EventResult {
  name: string;
  box: number[];
  status: Status;
  /** Lines only upstream has start with "-", lines only we have with "+". */
  diff: string[];
}

export interface Door {
  at: number[];
  to: string;
  tile: string;
  status: Status;
  note?: string;
}

export interface WalkResult {
  status: Status;
  /** Tiles the player can stand on here but not upstream, and the reverse. */
  extra: string[];
  lost: string[];
  /** Tiles you can get to here and never leave, though upstream lets you. */
  traps: string[];
  /** Event boxes upstream lets you use and we do not. */
  unreachable: string[];
}

export interface MapResult {
  slug: string;
  ours?: string;
  status: Status;
  size: string;
  tileDiffs: number;
  notes: string[];
  events: EventResult[];
  extraEvents: string[];
  doors: Door[];
  walk: WalkResult;
}

/** Map names without the file ending, in our spelling when we have the map. */
function canonical(line: string): string {
  return line.replace(/(\w+)\.tmx/g, (_, slug) => ourMapKey(slug) ?? slug);
}

function signature(e: GameEvent): string[] {
  return [
    `box ${e.box.join(",")}`,
    ...[...new Set(e.conditions)].sort().map((c) => `if ${c}`),
    ...e.actions.map((a) => `do ${canonical(a)}`),
  ];
}

function diffLines(up: string[], ours: string[]): string[] {
  const left = [...ours];
  const out: string[] = [];
  for (const line of up) {
    const at = left.indexOf(line);
    if (at < 0) out.push(`- ${line}`);
    else left.splice(at, 1);
  }
  out.push(...left.map((l) => `+ ${l}`));
  if (!out.length && up.join("\n") !== ours.join("\n")) out.push("- same lines, other order");
  return out;
}

/** Pairs events by content first and then by name, since names repeat upstream. */
export function compareEvents(up: GameEvent[], ours: GameEvent[]) {
  const left = ours.map((e) => ({ event: e, lines: signature(e) }));
  const results = new Map<GameEvent, EventResult>();
  const take = (e: GameEvent, at: number, lines: string[]) => {
    const [mate] = left.splice(at, 1);
    const diff = diffLines(lines, mate.lines);
    results.set(e, { name: e.name, box: e.box, status: diff.length ? "differs" : "matches", diff });
  };
  for (const e of up) {
    const lines = signature(e);
    const at = left.findIndex((o) => o.lines.join("\n") === lines.join("\n"));
    if (at >= 0) take(e, at, lines);
  }
  const score = (a: string[], b: string[]) =>
    (2 * a.filter((l) => b.includes(l)).length) / (a.length + b.length);
  for (const e of up) {
    if (results.has(e)) continue;
    const lines = signature(e);
    let best = -1;
    let bestScore = 0.5;
    left.forEach((o, i) => {
      const s = score(lines, o.lines) + (o.event.name === e.name ? 0.5 : 0);
      if (s >= bestScore) [best, bestScore] = [i, s];
    });
    if (best >= 0) take(e, best, lines);
    else results.set(e, { name: e.name, box: e.box, status: "missing", diff: [] });
  }
  return { events: up.map((e) => results.get(e)!), extra: left.map((o) => o.event.name) };
}

function boxTiles([x, y, w, h]: number[]): string[] {
  const out: string[] = [];
  for (let ty = y; ty < y + Math.max(h, 1); ty++) {
    for (let tx = x; tx < x + Math.max(w, 1); tx++) out.push(`${tx},${ty}`);
  }
  return out;
}

export function teleportsOf(events: GameEvent[]) {
  return events.flatMap((e) =>
    e.actions
      .filter((a) => nameOf(a) === "transition_teleport")
      .map((a) => {
        const [, map, x, y] = argsOf(a);
        return { event: e, map: map.replace(/\.tmx$/, ""), tile: `${Number(x)},${Number(y)}` };
      }),
  );
}

function usable(e: GameEvent, reachable: Set<string>): boolean | undefined {
  const names = e.conditions.filter((c) => c.startsWith("is ")).map(nameOf);
  if (names.includes("char_at")) return boxTiles(e.box).some((t) => reachable.has(t));
  if (!names.includes("char_facing_tile")) return undefined;
  return boxTiles(e.box).some((t) => {
    const [x, y] = t.split(",").map(Number);
    return (Object.keys(DIRS) as Dir[]).some((d) =>
      reachable.has(`${x + DIRS[d][0]},${y + DIRS[d][1]}`),
    );
  });
}

function compareWalk(up: CampaignMap, ours: OurMap, landings: string[]): WalkResult {
  const upSteps = upstreamSteps(up.tiled, up.tileProps, up.collisions);
  const oursSteps = ourSteps(ours.tiled, {
    blocked: blockedTileSets,
    directional: directionalTileSets,
  });
  const upReach = reach(upSteps, landings);
  const ourReach = reach(oursSteps, landings);
  const goals = teleportsOf(up.events).flatMap((t) => boxTiles(t.event.box));
  const trapped = (steps: Steps, r: Set<string>) =>
    goals.some((g) => r.has(g)) ? traps(steps, r, goals) : [];
  const upTraps = new Set(trapped(upSteps, upReach));
  const result = {
    extra: [...ourReach].filter((t) => !upReach.has(t)),
    lost: [...upReach].filter((t) => !ourReach.has(t)),
    traps: trapped(oursSteps, ourReach).filter((t) => !upTraps.has(t)),
    unreachable: up.events
      .filter((e) => usable(e, upReach) && usable(e, ourReach) === false)
      .map((e) => `${e.name} @${e.box.slice(0, 2).join(",")}`),
  };
  // One-way edges can differ even when the same tiles can be stood on.
  const sameSteps = [...upReach].every(
    (t) => (upSteps.get(t) ?? []).join() === (oursSteps.get(t) ?? []).join(),
  );
  const clean = sameSteps && Object.values(result).every((list) => !list.length);
  return { status: clean ? "matches" : "differs", ...result };
}

export function compareMap(
  up: CampaignMap,
  ours: OurMap | undefined,
  landings: string[],
): MapResult {
  const doors = teleportsOf(up.events).map((t): Door => {
    const status = ourMapKey(t.map) ? "matches" : "missing";
    return { at: t.event.box, to: t.map, tile: t.tile, status };
  });
  const size = `${up.tiled.width}x${up.tiled.height}`;
  if (!ours) {
    const walk = { status: "missing", extra: [], lost: [], traps: [], unreachable: [] } as const;
    return {
      slug: up.slug,
      status: "missing",
      size,
      tileDiffs: 0,
      notes: [],
      events: up.events.map((e) => ({ name: e.name, box: e.box, status: "missing", diff: [] })),
      extraEvents: [],
      doors: doors.map((d) => ({ ...d, status: "missing" })),
      walk: { ...walk, extra: [], lost: [], traps: [], unreachable: [] },
    };
  }
  const notes = mapNotes(up, ours);
  const tileDiffs = countTileDiffs(up, ours);
  const { events, extra } = compareEvents(up.events, ours.events);
  const walk = compareWalk(up, ours, landings);
  // Upstream's file names doors by its own map names. Ours only ignores case.
  for (const d of doors) {
    const written = ours.events
      .flatMap((e) => teleportsOf([e]))
      .filter((t) => ourMapKey(t.map) === ourMapKey(d.to));
    if (d.status === "matches" && !written.length) {
      d.status = "missing";
      d.note = "no door here leads there";
    } else if (written.some((t) => t.map.toLowerCase() !== ourMapKey(d.to)?.toLowerCase())) {
      d.status = "missing";
      d.note = `our file says ${written[0].map}, which the game cannot find`;
    } else if (!written.some((t) => t.tile === d.tile)) {
      d.status = "differs";
      d.note = `ours land on ${[...new Set(written.map((t) => t.tile))].join(" and ")}`;
    }
  }
  const same =
    !notes.length &&
    !tileDiffs &&
    !extra.length &&
    walk.status === "matches" &&
    events.every((e) => e.status === "matches") &&
    doors.every((d) => d.status === "matches");
  return {
    slug: up.slug,
    ours: ours.key,
    status: same ? "matches" : "differs",
    size,
    tileDiffs,
    notes,
    events,
    extraEvents: extra,
    doors,
    walk,
  };
}

function countTileDiffs(up: CampaignMap, ours: OurMap): number {
  let count = 0;
  const layers = Math.max(up.tiled.layers.length, ours.tiled.layers.length);
  for (let l = 0; l < layers; l++) {
    const [a, b] = [up.tiled.layers[l]?.cells ?? [], ours.tiled.layers[l]?.cells ?? []];
    for (let i = 0; i < Math.max(a.length, b.length); i++)
      if ((a[i] ?? "") !== (b[i] ?? "")) count++;
  }
  return count;
}

function mapNotes(up: CampaignMap, ours: OurMap): string[] {
  const notes: string[] = [];
  const known = new Set(ours.def.tilesets.map((t) => t.name));
  const used = new Set(
    ours.tiled.layers.flatMap((l) => l.cells.filter(Boolean).map((c) => c.split(":")[0])),
  );
  const unknown = [...used].filter((t) => !known.has(t));
  if (unknown.length) notes.push(`tilesets not registered, tiles invisible: ${unknown.join(", ")}`);
  if (!ours.eventsLoaded) notes.push("the scene does not load its events file");
  const inside = up.tiled.props.inside === "true";
  if (inside !== (ours.def.inside ?? false)) notes.push(`inside should be ${inside}`);
  const type = up.tiled.props.map_type ?? "";
  if (type !== "notype" && type !== (ours.def.locationType ?? "")) {
    notes.push(`map type should be ${type}, is ${ours.def.locationType ?? "unset"}`);
  }
  const names = ["north", "south", "east", "west", "slug", "edges"];
  const wrong = names.filter((n) => up.tiled.props[n] !== ours.tiled.props[n]);
  if (wrong.length) notes.push(`map properties differ: ${wrong.join(", ")}`);
  return notes;
}
