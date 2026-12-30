/** Same as in `event/types`, which would pull the whole game into the QA scripts. */
type Direction = "up" | "down" | "left" | "right";

/** Key priority: when more than one arrow is held, the first open one wins. */
export const DIRECTIONS: Direction[] = ["left", "right", "up", "down"];

/** The live player, driven one frame at a time. */
export interface ProbeTarget {
  width: number;
  height: number;
  place(tileX: number, tileY: number): void;
  tile(): { tileX: number; tileY: number };
  position(): { x: number; y: number };
  runFrame(held: Direction[]): void;
  /** The player overlaps something solid. Physics is erratic there, as no player starts there. */
  isInsideSolid(): boolean;
}

/** A move whose result changes when the player stands off the tile center. */
export interface NudgedMove {
  x: number;
  y: number;
  dir: Direction;
  nudge: Direction;
  frames: number;
}

export interface ProbedMoves {
  width: number;
  height: number;
  /** "x,y" to the open directions from the tile center, as a subset of "udlr". */
  moves: Record<string, string>;
  /** Blocked from the tile center, open after a nudge. */
  leaks: NudgedMove[];
  /** Open from the tile center, blocked after a nudge. */
  snags: NudgedMove[];
}

/** Shorter taps snap back to the center, longer ones reach the next tile. */
const NUDGE_FRAMES = [3, 5];
const RELEASE_FRAMES = 3;
const MAX_FRAMES = 60;

/** Hold `dir` until the player is on another tile or stops. */
function enteredTile(
  target: ProbeTarget,
  dir: Direction,
  onEnter: (x: number, y: number) => void,
): boolean {
  const start = target.tile();
  let last = target.position();
  let still = 0;
  for (let i = 0; i < MAX_FRAMES && still < 4; i++) {
    target.runFrame([dir]);
    const { tileX, tileY } = target.tile();
    if (tileX !== start.tileX || tileY !== start.tileY) {
      onEnter(tileX, tileY);
      return true;
    }
    const now = target.position();
    still = now.x === last.x && now.y === last.y ? still + 1 : 0;
    last = now;
  }
  return false;
}

/** Tap `nudge`, let go, and report whether the player rests off center on the same tile. */
function nudgePlayer(
  target: ProbeTarget,
  x: number,
  y: number,
  nudge: Direction,
  frames: number,
): boolean {
  target.place(x, y);
  const center = target.position();
  for (let i = 0; i < frames; i++) target.runFrame([nudge]);
  for (let i = 0; i < RELEASE_FRAMES; i++) target.runFrame([]);
  const { tileX, tileY } = target.tile();
  const rest = target.position();
  return tileX === x && tileY === y && (rest.x !== center.x || rest.y !== center.y);
}

/**
 * Try each direction from the center of each tile, and after a short tap to each side.
 * Solid tiles are tried only if some move gets the player onto them.
 */
export function probeMoves(target: ProbeTarget): ProbedMoves {
  const { width, height } = target;
  const moves: Record<string, string> = {};
  const leaks: NudgedMove[] = [];
  const snags: NudgedMove[] = [];

  const queue: { x: number; y: number }[] = [];
  const queued = new Set<string>();
  const enqueue = (x: number, y: number) => {
    if (queued.has(`${x},${y}`)) return;
    queued.add(`${x},${y}`);
    queue.push({ x, y });
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      target.place(x, y);
      target.runFrame([]);
      if (!target.isInsideSolid()) enqueue(x, y);
    }
  }

  for (const { x, y } of queue) {
    const open = DIRECTIONS.filter((dir) => {
      target.place(x, y);
      target.runFrame([]);
      return enteredTile(target, dir, enqueue);
    });
    if (open.length > 0) moves[`${x},${y}`] = open.map((dir) => dir[0]).join("");
    for (const dir of DIRECTIONS) {
      for (const nudge of DIRECTIONS) {
        if (nudge === dir) continue;
        for (const frames of NUDGE_FRAMES) {
          if (!nudgePlayer(target, x, y, nudge, frames)) continue;
          const crossed = enteredTile(target, dir, enqueue);
          if (crossed === open.includes(dir)) continue;
          (crossed ? leaks : snags).push({ x, y, dir, nudge, frames });
        }
      }
    }
  }
  return { width, height, moves, leaks, snags };
}
