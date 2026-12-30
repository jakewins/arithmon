import { isKnownMap } from "../data/maps";
import type { FaintTeleport, GameSession } from "../session";
import type { ActionDef, EventDef } from "./types";

/** Where every new game wakes until another place is stored. Old saves can lack a place. */
const FIRST_PLACE: FaintTeleport = { mapKey: "spyder_bedroom", tileX: 3, tileY: 4 };

export function isPartyDefeated({ player: { monsters } }: GameSession): boolean {
  return monsters.length > 0 && monsters.every((m) => m.fainted);
}

export function wakePlace(session: GameSession): FaintTeleport {
  const { faintTeleport } = session;
  return faintTeleport && isKnownMap(faintTeleport.mapKey) ? faintTeleport : FIRST_PLACE;
}

/**
 * Does the story go on after the player loses? Only if what the event still does (`rest`) sets a variable
 * that starts an event for the loser, as Billie's first fight does. Upstream lets every event go on, and so
 * gives rewards for lost battles. We do not copy that.
 */
export function hasLoseScene(rest: ActionDef[], events: EventDef[]): boolean {
  const set = rest.filter(({ type }) => type === "set_variable").map(({ args }) => args[0]);
  return events.some(({ conditions }) => {
    const variables = conditions.filter(({ type }) => type === "variable_set");
    return (
      variables.some((c) => c.operator === "not" && c.args[0] === "battle_last_result:won") &&
      variables.some((c) => c.operator === "is" && set.includes(c.args[0]))
    );
  });
}
