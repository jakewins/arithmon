/**
 * Lists each campaign event that does something after a battle.
 *
 *   npx tsx scripts/campaign/after-battle.ts [map]
 *
 * After a loss upstream runs the rest of the event. Ours ends it there (`stopLostBattles` in
 * src/game/event/engine.ts), but for `wild_encounter` and for a story that goes on for the loser.
 * What the list means for a player is in board/campaign/after-a-loss.md.
 */
import { hasLoseScene } from "../../src/game/event/lostBattle";
import type { EventDef } from "../../src/game/event/types";
import { readOurMap } from "./ours";
import { argsOf, nameOf, reachableMaps, type GameEvent } from "./upstream";

const BATTLES = ["start_battle", "wild_encounter"];
/** What only shows or tells something. Its loss harms nobody. */
const HARMLESS = [
  "translated_dialog",
  "char_talk",
  "char_face",
  "wait",
  "play_sound",
  "play_music",
];

const line = (text: string) => ({
  operator: /^not /.test(text) ? "not" : "is",
  type: nameOf(text),
  args: argsOf(text),
});

function asDef(event: GameEvent): EventDef {
  return {
    conditions: event.conditions.map(line),
    actions: event.actions.map(line),
  } as unknown as EventDef;
}

/** Two characters, and neither is the player. Some of our own files name only the other one. */
const isWatched = (args: string[]) => args.length > 1 && !args.slice(0, 2).includes("player");

/** Did the event set, before the battle, a variable that keeps itself from starting again? */
function closesItself(event: GameEvent, battle: number): boolean {
  const set = event.actions.slice(0, battle).filter((a) => nameOf(a) === "set_variable");
  return set.some((a) => event.conditions.includes(`not variable_set ${argsOf(a)[0]}`));
}

function report(events: GameEvent[]): string[] {
  const defs = events.map(asDef);
  return events.flatMap((event, index) => {
    const at = event.actions.findIndex((a) => BATTLES.includes(nameOf(a)));
    if (at < 0) return [];
    const rest = event.actions.slice(at + 1);
    if (rest.every((a) => HARMLESS.includes(nameOf(a)))) return [];
    let after = "ends in ours";
    if (nameOf(event.actions[at]) === "wild_encounter") after = "goes on in ours, without texts";
    else if (isWatched(argsOf(event.actions[at]))) after = "the player only watches";
    else if (hasLoseScene(defs[index].actions.slice(at + 1), defs))
      after = "goes on in ours, for the loser";
    if (closesItself(event, at)) after += "; CAN'T START AGAIN";
    return [
      `  ${event.name} [${event.box.join(",")}]: ${after}`,
      ...event.conditions.map((c) => `      if ${c}`),
      ...event.actions
        .slice(0, at)
        .filter((a) => /^(set_variable|lock|add_item|add_mon.*player|remove|modify)/.test(a))
        .map((a) => `      before: ${a}`),
      ...[event.actions[at], ...rest].map((a) => `      ${a}`),
    ];
  });
}

for (const map of reachableMaps()) {
  if (process.argv[2] && process.argv[2] !== map.slug) continue;
  const theirs = report(map.events);
  const ours = report(readOurMap(map.slug)?.events ?? []);
  if (theirs.length > 0) console.log(`${map.slug}\n upstream\n${theirs.join("\n")}`);
  if (ours.length > 0 && ours.join() !== theirs.join())
    console.log(
      `${map.slug}\n ours, where it differs\n${ours.filter((l) => !theirs.includes(l) || /^ {2}\S/.test(l)).join("\n")}`,
    );
}
