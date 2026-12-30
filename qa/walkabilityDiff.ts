import type { NudgedMove, ProbedMoves } from "../src/game/moveProbe";

/** `walkability.json` of a map baseline. See the baseline skill for the contract. */
export interface WalkabilityBaseline {
  map: string;
  width: number;
  height: number;
  variables: Record<string, string>;
  moves: Record<string, string>;
  npcs: { slug: string; x: number; y: number }[];
  teleports: { x: number; y: number; to_map: string; to_x: number; to_y: number }[];
}

export interface Tile {
  x: number;
  y: number;
}

export interface Move extends Tile {
  dir: DirKey;
}

export interface LostTarget extends Tile {
  name: string;
  /** Tiles the player can stand on here, from which only upstream gets to the target. */
  lostFrom: number;
}

export interface NpcDiff {
  slug: string;
  upstream?: Tile;
  ours?: Tile;
}

/** Each list holds only what a player can get to, upstream or here. */
export interface WalkabilityDiff {
  /** We allow what upstream blocks. */
  extra: Move[];
  /** As `extra`, but only when the key goes down in the middle of another step. */
  leaks: NudgedMove[];
  /** We block what upstream allows. */
  missing: Move[];
  /** Tiles the player can enter but not get out of, though upstream is not a trap there. */
  traps: Tile[];
  lost: LostTarget[];
  npcs: NpcDiff[];
  /** Open in both games from a standstill, but blocked here in the middle of another step. */
  snags: NudgedMove[];
  /** Differing moves on tiles that no player gets to in either game. */
  outOfReach: number;
  /** Tiles a player can get to, upstream or here. */
  tilesInPlay: Tile[];
}

export type DirKey = "u" | "d" | "l" | "r";
export const DIR_KEYS: DirKey[] = ["u", "d", "l", "r"];

type MoveSet = Map<string, Set<DirKey>>;

const keyOf = ({ x, y }: Tile) => `${x},${y}`;

function tileOf(key: string): Tile {
  const [x, y] = key.split(",").map(Number);
  return { x, y };
}

export function neighbor({ x, y }: Tile, dir: DirKey): Tile {
  switch (dir) {
    case "u":
      return { x, y: y - 1 };
    case "d":
      return { x, y: y + 1 };
    case "l":
      return { x: x - 1, y };
    case "r":
      return { x: x + 1, y };
  }
}

function toMoveSet(moves: Record<string, string>, extra: NudgedMove[] = []): MoveSet {
  const set: MoveSet = new Map(
    Object.entries(moves).map(([key, dirs]) => [key, new Set(dirs as Iterable<DirKey>)]),
  );
  for (const move of extra) {
    const key = keyOf(move);
    if (!set.has(key)) set.set(key, new Set());
    set.get(key)!.add(move.dir[0] as DirKey);
  }
  return set;
}

function reversed(moves: MoveSet): Map<string, string[]> {
  const sources = new Map<string, string[]>();
  for (const [key, dirs] of moves) {
    for (const dir of dirs) {
      const to = keyOf(neighbor(tileOf(key), dir));
      sources.set(to, [...(sources.get(to) ?? []), key]);
    }
  }
  return sources;
}

function flood(starts: string[], next: (key: string) => string[]): Set<string> {
  const seen = new Set(starts);
  const queue = [...starts];
  while (queue.length > 0) {
    for (const key of next(queue.pop()!)) {
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(key);
    }
  }
  return seen;
}

function reachableFrom(moves: MoveSet, starts: string[]): Set<string> {
  return flood(starts, (key) =>
    [...(moves.get(key) ?? [])].map((dir) => keyOf(neighbor(tileOf(key), dir))),
  );
}

/** The tiles from which the player can get to one of `targets`. No path goes on past `stops`. */
function ableToReach(
  sources: Map<string, string[]>,
  targets: string[],
  stops: string[] = [],
): Set<string> {
  return flood(targets, (key) =>
    stops.includes(key) && !targets.includes(key) ? [] : (sources.get(key) ?? []),
  );
}

/** The baseline as it would be if no step led onto `tiles`. */
export function withClosedTiles(baseline: WalkabilityBaseline, tiles: Tile[]): WalkabilityBaseline {
  const closed = new Set(tiles.map(keyOf));
  const isLeft = (from: string, dir: string) =>
    !closed.has(keyOf(neighbor(tileOf(from), dir as DirKey)));
  const moves = Object.entries(baseline.moves).map(([from, dirs]) => [
    from,
    [...dirs].filter((dir) => isLeft(from, dir)).join(""),
  ]);
  return { ...baseline, moves: Object.fromEntries(moves.filter(([, dirs]) => dirs)) };
}

/**
 * Compare our probed moves with the upstream ones.
 * A player starts from a teleport, next to an NPC, or from a tile in `starts`.
 */
export function diffWalkability(
  baseline: WalkabilityBaseline,
  probed: Pick<ProbedMoves, "width" | "height" | "moves" | "leaks" | "snags">,
  ourNpcs: { slug: string; x: number; y: number }[],
  starts: Tile[] = [],
): WalkabilityDiff {
  if (baseline.width !== probed.width || baseline.height !== probed.height) {
    throw new Error(
      `${baseline.map} is ${probed.width}x${probed.height} here, ` +
        `but ${baseline.width}x${baseline.height} upstream`,
    );
  }
  const upstream = toMoveSet(baseline.moves);
  const ours = toMoveSet(probed.moves);
  const oursWithLeaks = toMoveSet(probed.moves, probed.leaks);
  const upstreamSources = reversed(upstream);
  const ourSources = reversed(ours);

  // A solid tile has moves out of it but none into it, so it is no place to start.
  const npcSides = (npc: Tile) =>
    DIR_KEYS.map((dir) => keyOf(neighbor(npc, dir))).filter((key) => upstreamSources.has(key));
  const doors = baseline.teleports.map(keyOf);
  let entries = [...doors, ...baseline.npcs.flatMap(npcSides), ...starts.map(keyOf)];
  if (entries.length === 0)
    entries = [...upstream.keys()].filter((key) => upstreamSources.has(key));

  const upstreamReach = reachableFrom(upstream, entries);
  const ourReach = reachableFrom(oursWithLeaks, entries);
  const inPlay = (tile: Tile) => upstreamReach.has(keyOf(tile)) || ourReach.has(keyOf(tile));

  const extra: Move[] = [];
  const missing: Move[] = [];
  let outOfReach = 0;
  for (let y = 0; y < baseline.height; y++) {
    for (let x = 0; x < baseline.width; x++) {
      const key = keyOf({ x, y });
      for (const dir of DIR_KEYS) {
        const allowedUpstream = upstream.get(key)?.has(dir) ?? false;
        const allowedHere = ours.get(key)?.has(dir) ?? false;
        if (allowedUpstream === allowedHere) continue;
        if (!inPlay({ x, y })) outOfReach++;
        else (allowedHere ? extra : missing).push({ x, y, dir });
      }
    }
  }

  const exits = doors.length > 0 ? doors : entries;
  const upstreamEscapes = ableToReach(upstreamSources, exits);
  const ourEscapes = ableToReach(ourSources, exits);
  const traps = [...ourReach]
    .filter((key) => !ourEscapes.has(key))
    .filter((key) => !upstreamReach.has(key) || upstreamEscapes.has(key))
    .map(tileOf);

  // From a trap every target is lost, and the trap itself is the finding there.
  // But when only the doors are left, the player is shut in, and the door is the finding.
  const trapped = new Set(traps.map(keyOf));
  const free = [...ourReach].filter((key) => !trapped.has(key));
  const standing = free.every((key) => doors.includes(key)) ? [...ourReach] : free;
  const lostFrom = (targets: string[]): number => {
    // A door takes the player away in both games, so it is no way through to another target.
    const canUpstream = ableToReach(upstreamSources, targets, doors);
    const canHere = ableToReach(ourSources, targets, doors);
    return standing.filter((key) => canUpstream.has(key) && !canHere.has(key)).length;
  };
  const lost = [
    ...baseline.teleports.map((t) => ({
      name: `door to ${t.to_map}`,
      x: t.x,
      y: t.y,
      lostFrom: lostFrom([keyOf(t)]),
    })),
    ...baseline.npcs.map((n) => ({
      name: `npc ${n.slug}`,
      x: n.x,
      y: n.y,
      lostFrom: lostFrom(npcSides(n)),
    })),
  ].filter((target) => target.lostFrom > 0);

  const isExtra = (move: NudgedMove) =>
    inPlay(move) && !(upstream.get(keyOf(move))?.has(move.dir[0] as DirKey) ?? false);
  return {
    extra,
    leaks: probed.leaks.filter(isExtra),
    missing,
    traps,
    lost,
    npcs: diffNpcs(baseline.npcs, ourNpcs),
    snags: probed.snags.filter((move) => inPlay(move) && !isExtra(move)),
    outOfReach,
    tilesInPlay: [...new Set([...upstreamReach, ...ourReach])].map(tileOf),
  };
}

function diffNpcs(
  upstream: { slug: string; x: number; y: number }[],
  ours: { slug: string; x: number; y: number }[],
): NpcDiff[] {
  const slugs = new Set([...upstream, ...ours].map((npc) => npc.slug));
  return [...slugs].flatMap((slug) => {
    const theirs = upstream.find((npc) => npc.slug === slug);
    const here = ours.find((npc) => npc.slug === slug);
    if (theirs && here && theirs.x === here.x && theirs.y === here.y) return [];
    return [
      {
        slug,
        ...(theirs ? { upstream: { x: theirs.x, y: theirs.y } } : {}),
        ...(here ? { ours: { x: here.x, y: here.y } } : {}),
      },
    ];
  });
}
