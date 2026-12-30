import type { EventDef } from "../event/types";
import { DIRECTIONS, OPPOSITE, canStep, neighbor, type Collision, type Tile } from "./collision";

const keyOf = ({ x, y }: Tile) => `${x},${y}`;

/**
 * Where to put a player who arrives on `start`. That is `start` itself if they can walk from there
 * to an exit, or else the nearest such tile. Saves from before the walls worked can be on a roof.
 * A tile where an event puts a character is only right if the player is already there. Otherwise
 * characters and story conditions do not count, as those can change.
 */
export function rescueTile(
  collision: Collision,
  events: EventDef[],
  start: Tile,
  isMap: (mapKey: string) => boolean,
): Tile {
  const tiles: Tile[] = [];
  for (let y = 0; y < collision.height; y++) {
    for (let x = 0; x < collision.width; x++) tiles.push({ x, y });
  }
  const open = tiles.filter((tile) => isOpen(collision, tile));
  const canLeave = ableToReach(collision, open, exitTiles(events, isMap));
  // On a map that only the story takes the player out of, any open tile will do.
  const taken = new Set(characterTiles(events).map(keyOf));
  taken.delete(keyOf(start));
  const safe = open.filter(
    (tile) => (canLeave.size === 0 || canLeave.has(keyOf(tile))) && !taken.has(keyOf(tile)),
  );
  const distance = ({ x, y }: Tile) => Math.abs(x - start.x) + Math.abs(y - start.y);
  return safe.reduce(
    (best, tile) => (distance(tile) < distance(best) ? tile : best),
    safe[0] ?? start,
  );
}

/** A tile that a character can come onto from at least one side. */
function isOpen(collision: Collision, tile: Tile): boolean {
  return collision.regions.get(keyOf(tile))?.enterFrom.length !== 0;
}

/** The tiles where events put characters. */
function characterTiles(events: EventDef[]): Tile[] {
  return events
    .flatMap(({ actions }) => actions)
    .filter(({ type }) => type === "create_npc")
    .map(({ args }) => ({ x: Number(args[1]), y: Number(args[2]) }));
}

/** The tiles where an event takes the player to another map. */
export function exitTiles(events: EventDef[], isMap: (mapKey: string) => boolean): Tile[] {
  return events.flatMap(({ x, y, width = 1, height = 1, conditions, actions }) => {
    const leads = actions.some(
      ({ type, args }) => type === "transition_teleport" && isMap(args[1].replace(/\.tmx$/, "")),
    );
    if (!leads || x === undefined || y === undefined) return [];
    const box: Tile[] = [];
    for (let i = 0; i < width * height; i++) {
      box.push({ x: x + (i % width), y: y + Math.floor(i / width) });
    }
    const isBeside = conditions.some(({ type }) => type === "char_facing_tile");
    return isBeside ? box.flatMap((tile) => DIRECTIONS.map((dir) => neighbor(tile, dir))) : box;
  });
}

/** The keys of the open tiles from which a character can walk to one of `goals`. */
function ableToReach(collision: Collision, open: Tile[], goals: Tile[]): Set<string> {
  const openKeys = new Set(open.map(keyOf));
  const queue = goals.filter((tile) => openKeys.has(keyOf(tile)));
  const seen = new Set(queue.map(keyOf));
  for (let to = queue.pop(); to; to = queue.pop()) {
    for (const dir of DIRECTIONS) {
      const from = neighbor(to, OPPOSITE[dir]);
      if (seen.has(keyOf(from)) || !openKeys.has(keyOf(from))) continue;
      if (!canStep(collision, from, dir)) continue;
      seen.add(keyOf(from));
      queue.push(from);
    }
  }
  return seen;
}
