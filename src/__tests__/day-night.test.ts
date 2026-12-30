import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { isDaytime, setClock, timeFacts } from "../game/clock";
import { readyCampaignEvents } from "../game/event/campaignEvents";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext } from "../game/event/types";
import { session } from "../game/session";
import { setTint, tintOf } from "../game/world/tint";

const NIGHT = "0:0:128:128";
const BROWN = "102:51:0:128";
const at = (hour: number, minute = 0) => setClock(new Date(2024, 3, 15, hour, minute));

/** A scene that can hold one rectangle. */
function makeScene(): Phaser.Scene {
  let shape: Record<string, unknown> | null = null;
  const data = new Map<string, unknown>();
  const makeShape = () => {
    const self: Record<string, unknown> = {
      getData: (key: string) => data.get(key),
      setData: (key: string, value: unknown) => (data.set(key, value), self),
      destroy: () => (shape = null),
    };
    for (const name of ["setOrigin", "setScrollFactor", "setDepth", "setName"]) {
      self[name] = () => self;
    }
    return (shape = self);
  };
  return {
    scene: { key: "OverworldScene" },
    cameras: { main: { width: 256, height: 144 } },
    children: { getByName: () => shape },
    add: { rectangle: makeShape },
  } as unknown as Phaser.Scene;
}

/** The colour over the map at each of these moments, with the campaign's events running. */
function play(isInside: boolean) {
  const ownSession = { ...session, inside: isInside };
  const engine = new EventEngine(
    readyCampaignEvents(
      loadEventsFromYaml(readFileSync("public/assets/events/spyder.yaml", "utf8")),
    ).filter(({ name }) => name.includes("Day Cycle")),
  );
  const ctx = {
    scene: makeScene(),
    session: ownSession,
    variables: ownSession.player.gameVariables,
    npcs: new Map(),
    controls: { locked: false },
  } as unknown as EventContext;
  return {
    ctx,
    tint: () => {
      for (let i = 0; i < 3; i++) engine.update(ctx, 1 / 60);
      return tintOf(ctx.scene);
    },
  };
}

afterEach(() => setClock());

// From baseline/mechanic/day-and-night.
describe("the clock", () => {
  it.each([
    [0, 0, "night", "false"],
    [3, 59, "night", "false"],
    [4, 0, "dawn", "false"],
    [6, 0, "dawn", "true"],
    [8, 0, "morning", "true"],
    [12, 0, "afternoon", "true"],
    [16, 0, "dusk", "true"],
    [18, 0, "dusk", "false"],
    [19, 59, "dusk", "false"],
    [20, 0, "night", "false"],
  ])("%i:%i is %s, daytime %s", (hour, minute, stage_of_day, daytime) => {
    at(hour, minute);
    expect(timeFacts()).toMatchObject({ hour: String(hour), stage_of_day, daytime });
    expect(String(isDaytime())).toBe(daytime);
  });

  it("knows the day", () => {
    at(12);
    expect(timeFacts()).toMatchObject({
      ...{ weekday: "monday", season: "spring", day_of_year: "106", year: "2024" },
      leap_year: "true",
    });
  });
});

describe("the tint of the night", () => {
  it("comes at 20:00 and goes at 4:00, outside only", () => {
    const [outside, inside] = [play(false), play(true)];
    const tints = [
      [19, 59],
      [20, 0],
      [3, 59],
      [4, 0],
    ].map(([hour, minute]) => {
      at(hour, minute);
      return [outside.tint(), inside.tint()];
    });
    expect(tints).toEqual([
      [undefined, undefined],
      [NIGHT, undefined],
      [NIGHT, undefined],
      [undefined, undefined],
    ]);
  });

  it.each([true, false])("leaves the colour of a flashback alone, inside: %s", (isInside) => {
    at(23);
    const { ctx, tint } = play(isInside);
    tint();
    setTint(ctx.scene, BROWN);
    expect(tint()).toBe(BROWN);
    setTint(ctx.scene);
    expect(tint()).toBe(isInside ? undefined : NIGHT);
  });
});
