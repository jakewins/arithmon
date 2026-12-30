import type { Monster } from "../model/Monster";
import type { EventContext } from "./types";

/** The player's monster whose id is in a variable: in the party, or in storage. */
export function monsterInVariable(
  { variables, session }: EventContext,
  name: string,
): Monster | undefined {
  const id = variables.get(name);
  const kennels = Object.values(session.kennels).flatMap(({ monsters }) => monsters);
  return [...session.player.monsters, ...session.monsterStorage, ...kennels].find(
    (monster) => monster.id === id,
  );
}
