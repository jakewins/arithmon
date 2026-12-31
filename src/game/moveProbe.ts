/** Not from `event/types`, which would pull the whole game into the QA scripts. */
const DIRECTIONS = ["up", "down", "left", "right"] as const;
type Direction = (typeof DIRECTIONS)[number];

/** The live player, driven one frame at a time. */
export interface ProbeTarget {
  width: number;
  height: number;
  place(tileX: number, tileY: number): void;
  tile(): { tileX: number; tileY: number };
  /** In tiles, with fractions during a step. */
  position(): { x: number; y: number };
  runFrame(held: Direction[]): void;
}

/** A move that gives another result when its key goes down in the middle of a step. */
export interface NudgedMove {
  x: number;
  y: number;
  dir: Direction;
  /** The step before it. The player starts one tile back, or on x,y if that way is blocked. */
  nudge: Direction;
  frames: number;
}

/** A step that ends on another tile than the next one, such as a jump down a ledge. */
export interface LongMove {
  x: number;
  y: number;
  dir: Direction;
  toX: number;
  toY: number;
}

export interface ProbedMoves {
  width: number;
  height: number;
  /** "x,y" to the open directions, as a subset of "udlr". */
  moves: Record<string, string>;
  /** Blocked from a standstill, open in mid-step. */
  leaks: NudgedMove[];
  /** Open from a standstill, blocked in mid-step. */
  snags: NudgedMove[];
  longMoves: LongMove[];
  /** Tiles where the player came to rest between tiles, with the direction of the move. */
  offCenter: { x: number; y: number; dir: Direction }[];
}

/** How long the first key is down before the second one: at the start, and well into the step. */
const NUDGE_FRAMES = [2, 5];
/** Enough for the longest belt, of 20 tiles. */
const MAX_FRAMES = 600;

/**
 * Hold the keys for some frames, then let go and wait until the player rests.
 * Returns each tile that the player comes onto.
 */
function visitedTiles(
  target: ProbeTarget,
  presses: { dir: Direction; frames: number }[],
): { x: number; y: number }[] {
  const visited: { x: number; y: number }[] = [];
  let last = target.tile();
  const runFrame = (held: Direction[]) => {
    target.runFrame(held);
    const { tileX, tileY } = target.tile();
    if (tileX !== last.tileX || tileY !== last.tileY) visited.push({ x: tileX, y: tileY });
    last = { tileX, tileY };
  };
  for (const { dir, frames } of presses) for (let i = 0; i < frames; i++) runFrame([dir]);
  let still = 0;
  for (let i = 0; i < MAX_FRAMES && still < 3; i++) {
    const before = target.position();
    runFrame([]);
    const after = target.position();
    still = before.x === after.x && before.y === after.y ? still + 1 : 0;
  }
  return visited;
}

/** Try each direction from each tile, from a standstill and in the middle of another step. */
export function probeMoves(target: ProbeTarget, framesPerTile: number): ProbedMoves {
  const { width, height } = target;
  const moves: Record<string, string> = {};
  const leaks: NudgedMove[] = [];
  const snags: NudgedMove[] = [];
  const longMoves: LongMove[] = [];
  const offCenter: ProbedMoves["offCenter"] = [];
  const isOpen = (x: number, y: number, dir: Direction) =>
    moves[`${x},${y}`]?.includes(dir[0]) ?? false;

  const eachMove = (visit: (x: number, y: number, dir: Direction) => void) => {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) for (const dir of DIRECTIONS) visit(x, y, dir);
    }
  };
  eachMove((x, y, dir) => {
    target.place(x, y);
    const visited = visitedTiles(target, [{ dir, frames: 2 }]);
    if (visited.length > 0) moves[`${x},${y}`] = (moves[`${x},${y}`] ?? "") + dir[0];
    if (visited.length > 1) {
      const { x: toX, y: toY } = visited[visited.length - 1];
      longMoves.push({ x, y, dir, toX, toY });
    }
    const rest = target.position();
    const { tileX, tileY } = target.tile();
    if (rest.x !== tileX || rest.y !== tileY) offCenter.push({ x, y, dir });
  });

  // Now each move that starts in mid-step must agree with the same move from a standstill.
  eachMove((startX, startY, nudge) => {
    if (longMoves.some((m) => m.x === startX && m.y === startY && m.dir === nudge)) return;
    for (const dir of DIRECTIONS) {
      if (dir === nudge) continue;
      for (const frames of NUDGE_FRAMES) {
        target.place(startX, startY);
        const visited = visitedTiles(target, [
          { dir: nudge, frames },
          // Long enough to start one move, too short to start two.
          { dir, frames: framesPerTile + 4 - frames },
        ]);
        const hasNudged = isOpen(startX, startY, nudge);
        const { x, y } = hasNudged
          ? (visited.shift() ?? { x: -1, y: -1 })
          : { x: startX, y: startY };
        const hasMoved = visited.length > 0;
        if (hasMoved === isOpen(x, y, dir)) continue;
        (hasMoved ? leaks : snags).push({ x, y, dir, nudge, frames });
      }
    }
  });
  return { width, height, moves, leaks, snags, longMoves, offCenter };
}
