import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { loadEventsFromYaml } from "../game/event/loader";

const events = loadEventsFromYaml(readFileSync("public/assets/events/spyder_routea.yaml", "utf8"));
const actionsOf = (name: string) =>
  events
    .find((event) => event.name === name)
    ?.actions.map(({ type, args }) => `${type} ${args.join()}`);

// Whoever leaves or saves while Billie still speaks must not have to fight again.
it("Route A counts the win over Billie before anything else happens", () => {
  const actions = actionsOf("Billie") ?? [];
  const battle = actions.findIndex((action) => action.startsWith("start_battle"));
  expect(battle).toBeGreaterThan(0);
  expect(actions[battle + 1]).toBe("set_variable routeabillie:yes");
});

it("Route A plays its music after a battle", () => {
  expect(actionsOf("Route Music After a Battle")).toEqual(["play_music music_the_wild_places"]);
});
