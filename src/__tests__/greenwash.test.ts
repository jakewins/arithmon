import { readFileSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { addItem } from "../game/item/inventory";
import { missionProgress, openMissions } from "../game/mission";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

let answer = "";
registerAction("test_choose", ([variable]) => ({
  type: "test_choose",
  done: true,
  start: () => session.player.gameVariables.set(variable, answer),
  update() {},
  cleanup() {},
}));

const eventsOf = (map: string) =>
  loadEventsFromYaml(readFileSync(`public/assets/events/${map}.yaml`, "utf8"));

/** Selby's events, without the windows, and with the player in front of Selby. */
const selby = eventsOf("spyder_greenwash_level2")
  .filter(({ name }) => /^Talk (Fossilisator|Got)|^Both Fossils/.test(name))
  .map((event) => ({
    ...event,
    conditions: event.conditions.filter(({ type }) => type !== "char_facing_char"),
    actions: event.actions.flatMap(({ type, args }) => {
      if (type === "translated_dialog_choice") return [{ type: "test_choose", args: [args[1]] }];
      return ["translated_dialog", "char_face"].includes(type) ? [] : [{ type, args }];
    }),
  }));

function talk(says: string): void {
  answer = says;
  const ctx = {
    session,
    player: { tileX: 10, tileY: 19, facing: "up" },
    variables: session.player.gameVariables,
    npcs: new Map(),
    controls: { locked: false },
  } as unknown as EventContext;
  const engine = new EventEngine(selby);
  for (let frame = 0; frame < 30; frame++) {
    ctx.interactPressed = frame === 0;
    engine.update(ctx, 0.05);
  }
}

const owned = () => [
  ...session.player.monsters,
  ...Object.values(session.kennels).flatMap(({ monsters }) => monsters),
];

beforeEach(resetSession);

// baseline/event/revive-fossils. "r" and "s" find a fossil.
it.each([
  ["r yes s yes", 2],
  ["s yes r yes", 2],
  ["r s yes", 2],
  ["r no yes s no yes", 2],
  ["r no s no yes", 2],
  ["r s no no yes yes", 2],
  ["s yes yes r yes yes", 2],
  ["r yes", 1],
  ["r s no", 0],
])("Selby after %s: %d monsters", (visits, count) => {
  const { player } = session;
  player.monsters = Array.from({ length: 5 }, () => Monster.spawn("nut", 5));
  player.gameVariables.set("maniac_achievements", "yes");
  talk("yes");
  for (const visit of visits.split(" ")) {
    if (visit === "r") addItem(player.inventory, "rhincus_fossil");
    else if (visit === "s") addItem(player.inventory, "shammer_fossil");
    else talk(visit);
  }

  const revived = owned().filter(({ slug }) => slug !== "nut");
  expect(new Set(revived.map(({ slug }) => slug)).size).toBe(count);
  expect(revived.map(({ level }) => level)).toEqual(Array(count).fill(30));
  const marks = ["got_rhincus", "got_shammer", "got_both_fossils"].map((mark) =>
    player.gameVariables.get(mark),
  );
  if (count < 2) return expect(marks[2]).toBeUndefined();
  expect(marks).toEqual(["yes", "yes", "yes"]);
  expect([...player.inventory.keys()]).toEqual([]);
  expect(openMissions(session).map((m) => Math.round(missionProgress(player, m)))).toEqual([67]);
  player.gameVariables.set("catgirl_candy_hastraded", "yes");
  expect(openMissions(session)).toEqual([]);
});
