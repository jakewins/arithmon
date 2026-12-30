import type { Monster } from "../model/Monster";
import type { EventContext } from "./types";

/** The player's monster whose id is in a variable: in the party, or in storage. */
export function monsterInVariable(
  { variables, session }: EventContext,
  name: string,
): Monster | undefined {
  const id = variables.get(name);
  const kennels = Object.values(session.kennels).flatMap(({ monsters }) => monsters);
  return [...session.player.monsters, ...kennels].find((monster) => monster.id === id);
}

/** The monster whose id is in a variable, if the player or a trainer has it with them. */
export function partyMonsterInVariable(
  { variables, session }: EventContext,
  name: string,
): Monster | undefined {
  const id = variables.get(name);
  const parties = [session.player.monsters, ...session.npcParties.values()];
  return parties.flat().find((monster) => monster.id === id);
}

/** That monster, or the whole party of the player without a name. */
export function monstersOf(ctx: EventContext, name?: string): Monster[] {
  if (!name) return ctx.session.player.monsters;
  const monster = partyMonsterInVariable(ctx, name);
  return monster ? [monster] : [];
}
