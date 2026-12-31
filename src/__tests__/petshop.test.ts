import { readFileSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

// Denzel's Vivipere, from baseline/event/vivipere-gift.

const FILE = "public/assets/events/spyder_flower_petshop.yaml";
const denzel = loadEventsFromYaml(readFileSync(FILE, "utf8"))
  .filter(({ name }) => name.startsWith("Talk Shop Keeper"))
  .map((event) => ({
    ...event,
    // The windows need a screen.
    actions: event.actions.filter(({ type }) => type !== "translated_dialog"),
  }));

function talk(): void {
  const ctx = {
    session,
    player: { tileX: 5, tileY: 5, facing: "left" },
    variables: session.player.gameVariables,
    npcs: new Map([["spyder_flowerpetshop_denzel", { tileX: 4, tileY: 5 }]]),
    controls: { locked: false },
    interactPressed: true,
  } as unknown as EventContext;
  const engine = new EventEngine(denzel);
  engine.update(ctx, 0.05);
  ctx.interactPressed = false;
  for (let frame = 0; frame < 20; frame++) engine.update(ctx, 0.05);
}

const party = () => session.player.monsters.map(({ slug, level }) => `${slug} ${level}`);
const shelter = () => session.kennels.Kennel.monsters.map(({ slug }) => slug);

beforeEach(resetSession);

it("gives one, and a second only for a Vivicinder", () => {
  talk();
  talk();
  expect(party()).toEqual(["vivipere 5"]);

  const others = ["vividactil", "viviphyta", "vivisource", "viviteel", "vivitrans", "vivitron"];
  for (const slug of others) {
    session.player.monsters = [Monster.spawn(slug, 26)];
    talk();
    expect(party()).toEqual([`${slug} 26`]);
  }

  session.player.monsters = [Monster.spawn("vivicinder", 26)];
  talk();
  talk();
  expect(party()).toEqual(["vivicinder 26", "vivipere 5"]);
});

it("goes to the shelter if the party is full", () => {
  session.player.monsters = Array.from({ length: 6 }, () => Monster.spawn("nut", 5));
  talk();
  talk();
  expect(party()).toEqual(Array(6).fill("nut 5"));
  expect(shelter()).toEqual(["vivipere"]);
});
