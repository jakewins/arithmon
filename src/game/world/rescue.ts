import type { Direction, EventDef } from "../event/types";
import type { SavedLocation } from "../save";
import { battleCount, type BattleResult, type GameSession } from "../session";
import {
  DIRECTIONS,
  OPPOSITE,
  canStep,
  isOpenTile,
  isSwimmable,
  neighbor,
  type Collision,
  type Tile,
} from "./collision";

const keyOf = ({ x, y }: Tile) => `${x},${y}`;

/**
 * Where to put a player who arrives on `start`. That is `start` itself if they can walk from there
 * to an exit, or else the nearest such tile. Saves from before the walls worked can be on a roof.
 * A tile where an event puts a character is only right if the player is already there. Otherwise
 * characters and story conditions do not count, as those can change. The same goes for a water tile.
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
  const open = tiles.filter((tile) => isOpenTile(collision, tile));
  const canLeave = ableToReach(collision, open, exitTiles(events, isMap));
  // On a map that only the story takes the player out of, any open tile will do.
  const taken = new Set(characterTiles(events).map(keyOf));
  const isStart = ({ x, y }: Tile) => x === start.x && y === start.y;
  const isFree = (tile: Tile) => !taken.has(keyOf(tile)) && !isSwimmable(collision, tile);
  const safe = open.filter(
    (tile) => (canLeave.size === 0 || canLeave.has(keyOf(tile))) && (isStart(tile) || isFree(tile)),
  );
  const distance = ({ x, y }: Tile) => Math.abs(x - start.x) + Math.abs(y - start.y);
  return safe.reduce(
    (best, tile) => (distance(tile) < distance(best) ? tile : best),
    safe[0] ?? start,
  );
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

const FLOWER_CITY_CLINIC: SavedLocation = {
  mapKey: "spyder_flower_city",
  tileX: 16,
  tileY: 16,
  facing: "down",
};

const hasBeatenOne = (results: BattleResult[], trainers: RegExp) =>
  results.some(({ opponent, outcome }) => outcome === "won" && trainers.test(opponent));

/** Where the door of the first mansion was. */
const OLD_MANSION_DOOR: SavedLocation = {
  mapKey: "spyder_route3",
  tileX: 22,
  tileY: 11,
  facing: "down",
};

/** The trainers of Route A and of today's mansion. The old maps had none. */
const TRAINERS_BY_THE_MANSION = /^spyder_(routea|mansion|basement|top)_/;

/**
 * The first mansion stood on Route 3. Today's is behind Route A and its trainers. Who never won there goes back to
 * Route 3, not to a place far too hard for them.
 */
function leaveOldMansion(saved: SavedLocation, results: BattleResult[]): SavedLocation {
  const isOld = saved.mapKey.startsWith("spyder_mansion");
  return isOld && !hasBeatenOne(results, TRAINERS_BY_THE_MANSION) ? OLD_MANSION_DOOR : saved;
}

/** The trainers of Nimrod and of the way there from Candy Town, where an old save can be. The old maps had none. */
const TRAINERS_BY_NIMROD = /^spyder_(nimrod|route5|route6|tunnelb|greenwash)_/;

const BEHIND_NIMROD = [
  "spyder_route5",
  "spyder_timber_town",
  "spyder_timber_center",
  "spyder_timber_scoop",
  "spyder_timber_cafe",
  "spyder_timber_house",
  "spyder_tunnel",
  "spyder_tunnel_below",
  "spyder_route6",
  "spyder_scoop1",
  "spyder_scoop2",
  "spyder_scoop3",
  "spyder_scoop4",
  "spyder_candy_port",
  "spyder_candy_inn1",
  "spyder_candy_inn2",
  "spyder_diamond_hill",
  "spyder_greenwash_greenhouse",
  "spyder_greenwash",
  "spyder_greenwash_level2",
  "spyder_greenwash_level3",
  "spyder_candy_town",
  "spyder_candy_cafe",
  "spyder_candy_scoop",
  "spyder_candy_house1",
  "spyder_candy_house2",
  "spyder_candy_house3",
  "spyder_candy_center",
  "spyder_candy_hospital1",
  "spyder_candy_hospital2",
  "spyder_candy_hospital3",
];

/**
 * Nimrod and the maps behind it open late in the story. The old maps let everybody in, and the only way out leads to
 * the north west of Flower City. Who cannot be there yet goes on in front of the clinic.
 */
function leaveNimrod(
  saved: SavedLocation,
  { player: { gameVariables }, battleResults }: GameSession,
): SavedLocation {
  const { mapKey, tileX: x, tileY: y } = saved;
  const isInNimrod = mapKey.startsWith("spyder_nimrod_");
  if (!isInNimrod && !BEHIND_NIMROD.includes(mapKey)) return saved;
  if (hasBeatenOne(battleResults, TRAINERS_BY_NIMROD)) return saved;
  // The captain's boat goes to Timber Town. From there the player gets as far as Tru's office.
  const isInOffice = mapKey === "spyder_nimrod_bottom" && x <= 6 && y >= 15;
  const cameByBoat = gameVariables.get("captainreturns") === "yes" && (!isInNimrod || isInOffice);
  const cameByFrontDoor = isInNimrod && gameVariables.get("dojothrimonster") === "yes";
  return cameByBoat || cameByFrontDoor ? saved : FLOWER_CITY_CLINIC;
}

const OMNICHANNEL_DOOR: SavedLocation = {
  mapKey: "spyder_cotton_town",
  tileX: 17,
  tileY: 10,
  facing: "down",
};

/** On this row of the radio tower the last battle starts. */
const BEAVERBROOK_ROW = 16;

/**
 * Omnichannel opens after the hospital's cure, and its lift needs the nurse's pass. Nobody saves past Beaverbrook
 * without a win. The first tower came with the surfboard, so this holds for a save with the board too.
 */
export function leaveOmnichannel(
  saved: SavedLocation,
  { player, battleResults }: GameSession,
): SavedLocation {
  const isInStudio = saved.mapKey === "spyder_radiotower";
  if (!isInStudio && !saved.mapKey.startsWith("spyder_omnichannel")) return saved;
  if (player.gameVariables.get("hospitalcure") !== "yes") return OMNICHANNEL_DOOR;
  const canBeThere =
    player.gameVariables.get("nurse_spyder") === "yes" &&
    (saved.tileY > BEAVERBROOK_ROW ||
      battleCount(battleResults, "spyder_omnichannel_beaverbrook", "won") > 0);
  if (!isInStudio || canBeThere) return saved;
  return { mapKey: "spyder_omnichannel4", tileX: 10, tileY: 2, facing: "down" };
}

/**
 * Where an old save goes on. In Flower City, the north west with Nimrod and the yard of the dojo open late in the
 * story. The old map had no walls there, so an old save can be inside, from where the only way leads to Timber Town.
 */
export function leaveClosedParts(saved: SavedLocation, session: GameSession): SavedLocation {
  const { player, battleResults } = session;
  const { gameVariables, inventory } = player;
  const { mapKey, tileX: x, tileY: y } = saved;
  // The monk lets nobody into the dojo without the pass. The first dojo had no fights, and could be entered at once.
  if (mapKey.startsWith("spyder_dojo") && !inventory.has("dojo_pass")) {
    return FLOWER_CITY_CLINIC;
  }
  if (mapKey !== FLOWER_CITY_CLINIC.mapKey) {
    return leaveOmnichannel(leaveOldMansion(leaveNimrod(saved, session), battleResults), session);
  }
  // Nimrod's guard lets the player in, or the captain has taken them to Timber Town and they came from there.
  const canBeNorthWest =
    hasBeatenOne(battleResults, TRAINERS_BY_NIMROD) ||
    ["dojothrimonster", "captainreturns"].some((name) => gameVariables.get(name) === "yes");
  const isNorthWest = (x <= 10 && y <= 16) || (x <= 20 && y <= 9);
  const isDojoYard = x >= 33 && x <= 37 && y >= 13 && y <= 17;
  const isClosed = (isNorthWest && !canBeNorthWest) || (isDojoYard && !inventory.has("dojo_pass"));
  return isClosed ? FLOWER_CITY_CLINIC : saved;
}

/** The bank of Timber Town, on the side of the clinic. */
const TIMBER_TOWN_BANK: SavedLocation = {
  mapKey: "spyder_timber_town",
  tileX: 31,
  tileY: 24,
  facing: "down",
};

/**
 * The doorman stands in the only gap before the Walled Garden until the player has the gold pass, and behind the gap
 * is water. An old save can be in the garden or its yard without the pass or the board, and would be shut in.
 */
export function leaveWalledGarden(saved: SavedLocation, { player }: GameSession): SavedLocation {
  const { mapKey, tileX: x, tileY: y } = saved;
  const isInYard = mapKey === TIMBER_TOWN_BANK.mapKey && x >= 27 && x <= 33 && y >= 6 && y <= 14;
  if (!isInYard && !mapKey.startsWith("spyder_timber_walledgarden")) return saved;
  const canLeave = player.inventory.has("gold_pass") && player.inventory.has("surfboard");
  return canLeave ? saved : TIMBER_TOWN_BANK;
}

/** Where a held arrow key could lead a player out again who just came in on `tile`: behind them, or onto a door. */
export function waysBack(events: EventDef[], tile: Tile, facing: Direction): Direction[] {
  return DIRECTIONS.filter((dir) => {
    const open = events.filter(({ conditions }) =>
      conditions.every(({ type, args }) => type !== "char_facing" || args[1] === dir),
    );
    const next = neighbor(tile, dir);
    const isDoor = exitTiles(open, () => true).some(({ x, y }) => x === next.x && y === next.y);
    return dir === OPPOSITE[facing] || isDoor;
  });
}
