import { timeFacts } from "../clock";
import type { EventDef } from "../event/types";
import type { GameSession } from "../session";
import { exitTiles } from "./rescue";
import { isSwimmable, type Collision, type Tile } from "./collision";

/** The look of a player in the water. Upstream has one for everybody. */
export const SWIMMER = "swimmer";

export const isSwimmer = ({ player }: GameSession): boolean => player.template === SWIMMER;

/** Nothing takes the board away again: no event does, and no shop buys it. */
export const hasSurfboard = ({ player }: GameSession): boolean => player.inventory.has("surfboard");

/** The answer to the question at the shore, which is saved. A step onto land takes it back. */
export const mayEnterWater = ({ player }: GameSession): boolean =>
  player.gameVariables.get("swimming") === "yes";

/**
 * Maps that are not built and checked yet. No door in the water leads there or away from there, until the story
 * named here takes its map out. The doors on land are open.
 */
const SHUT_BY_WATER = [
  "spyder_candy_town", // STORY-0303
  "spyder_routee", // STORY-0313
];

/** The same, but no door leads there at all. */
const SHUT = [
  "spyder_dragonscave", // STORY-0310
];

/** Is the door from map `from` to map `to` on this tile still shut? */
export const isShutDoor = (collision: Collision, tile: Tile, from: string, to: string): boolean =>
  SHUT.includes(to) ||
  ([from, to].some((map) => SHUT_BY_WATER.includes(map)) && isSwimmable(collision, tile));

/** The events of a map without its doors that are still shut. */
export const withoutShutDoors = (
  collision: Collision,
  events: EventDef[],
  mapKey: string,
): EventDef[] =>
  events.filter((event) => {
    const [door] = exitTiles([event], () => true);
    return !door || !exitTiles([event], (to) => isShutDoor(collision, door, mapKey, to)).length;
  });

/**
 * On each new map and after a load: whoever comes out in the water swims, and without the board the water is shut. An old save can
 * have either wrong.
 */
export function settleInWater(session: GameSession, collision: Collision, tile: Tile): void {
  const { gameVariables } = session.player;
  if (!hasSurfboard(session)) gameVariables.remove("swimming");
  else if (isSwimmable(collision, tile)) gameVariables.set("swimming", "yes");
}

/**
 * The picture behind a battle. Not as upstream: always the sea for a swimmer. On many maps two events set the
 * meadow and the sea in turn, frame by frame, and upstream shows what was last.
 */
export function battleEnvironment(session: GameSession): string {
  if (!isSwimmer(session)) return session.environment;
  return timeFacts().stage_of_day === "night" ? "night_ocean" : "ocean";
}
