import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventDef } from "../game/event/types";

const PORTS = ["paper_town", "leather_town", "flower_city", "timber_town", "candy_port"];

const eventsOf = (town: string) =>
  loadEventsFromYaml(readFileSync(`public/assets/events/spyder_${town}.yaml`, "utf8"));

/** Whether the event runs when these variables are `yes` and no others are set. */
const runsWith = (variables: string[]) => (event: EventDef) =>
  event.conditions.every(
    ({ operator, type, args }) =>
      type !== "variable_set" ||
      (operator === "is") === variables.some((name) => args[0] === `${name}:yes`),
  );

// baseline/event/captains-boat
describe.each(PORTS)("the captain in %s", (town) => {
  const events = eventsOf(town);

  // Upstream asks twice in some states.
  it.each([
    { seen: [], ports: 3 },
    { seen: ["seentimber"], ports: 4 },
    { seen: ["seencandy"], ports: 5 },
    { seen: ["seentimber", "seencandy"], ports: 5 },
  ])("asks once, with $ports places after $seen", ({ seen, ports }) => {
    const questions = events
      .filter(({ name }) => name.startsWith("Talk Captain"))
      .filter(runsWith(["captainreturns", ...seen]))
      .flatMap(({ actions }) => actions.filter(({ type }) => type === "translated_dialog_choice"))
      .map(({ args }) => args[0]);
    // Candy Port is reached only from Candy Town, which notes that.
    const isSilent = town === "candy_port" && !seen.includes("seencandy");
    expect(questions).toEqual(isSilent ? [] : [PORTS.slice(0, ports).join(":")]);
  });

  it("forgets the answer first, and lands where every other captain does", () => {
    const trips = (from: EventDef[]) =>
      PORTS.map((port) => {
        const [event, ...others] = from.filter(({ conditions }) =>
          conditions.some(({ args }) => args[0] === `rivergoto:${port}`),
        );
        expect(others).toEqual([]);
        expect(event.actions[0]).toMatchObject({
          type: "set_variable",
          args: ["rivergoto:nothing"],
        });
        return event.actions.find(({ type }) => type === "transition_teleport")?.args;
      });
    expect(trips(events)).toEqual(trips(eventsOf("paper_town")));
  });
});
