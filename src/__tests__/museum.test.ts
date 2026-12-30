import { readFileSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { ActionDef, EventContext } from "../game/event/types";
import { resetSession, session } from "../game/session";

const FILE = "public/assets/events/spyder_leather_museum.yaml";
const all = loadEventsFromYaml(readFileSync(FILE, "utf8"));

const player = { tileX: 1, tileY: 9, facing: "up" };
let answer = "";
registerAction("test_choose", ([variable]) => ({
  type: "test_choose",
  done: true,
  start: () => session.player.gameVariables.set(variable, answer),
  update() {},
  cleanup() {},
}));
registerAction("test_walk", ([, x, y]) => ({
  type: "test_walk",
  done: true,
  start: () => Object.assign(player, { tileX: Number(x), tileY: Number(y) }),
  update() {},
  cleanup() {},
}));

/** The windows and the walks need a screen. */
function withoutScreen({ type, args }: ActionDef): ActionDef[] {
  if (type === "translated_dialog_choice") return [{ type: "test_choose", args: [args[1]] }];
  if (type === "pathfind") return [{ type: "test_walk", args }];
  return ["translated_dialog", "char_stop"].includes(type) ? [] : [{ type, args }];
}
const ticketLine = all
  .filter(({ name }) => /Pay|Afford/.test(name))
  .map((event) => ({ ...event, actions: event.actions.flatMap(withoutScreen) }));

beforeEach(resetSession);

// From baseline/event/museum-ticket. y 8 is in, y 10 is the door.
it.each([
  { price: 50, money: 500, says: "yes", y: 8, left: 450, next: 50 },
  { price: 50, money: 49, says: "yes", y: 10, left: 49, next: 100 },
  { price: 50, money: 0, says: "no", y: 8, left: 0, next: 100 },
  { price: 100, money: 100, says: "yes", y: 8, left: 0, next: 100 },
  { price: 100, money: 99, says: "yes", y: 10, left: 99, next: 100 },
  { price: 100, money: 500, says: "no", y: 10, left: 500, next: 100 },
  { price: 100, money: 0, says: "no", y: 10, left: 0, next: 100 },
])("asks $price of $money, $says: to y $y", ({ price, money, says, y, left, next }) => {
  const variables = session.player.gameVariables;
  if (price === 100) variables.set("notpaidmuseum", "yes");
  session.player.money = money;
  answer = says;
  Object.assign(player, { tileX: 1, tileY: 9 });
  const controls = { locked: false };
  const ctx = { session, player, variables, npcs: new Map(), controls } as unknown as EventContext;
  const engine = new EventEngine(ticketLine);
  for (let frame = 0; frame < 20; frame++) engine.update(ctx, 0.05);

  expect([player.tileY, session.player.money, controls.locked]).toEqual([y, left, false]);
  expect(variables.get("paymuseum")).toBe("null"); // The question can come again.
  expect(variables.get("notpaidmuseum") === "yes").toBe(next === 100);
});

it("keeps those who wander off the entrance, where one would stop a player who paid", () => {
  const actions = all.flatMap((event) => event.actions);
  const created = actions.filter(({ type }) => type === "create_npc").map(({ args }) => args[0]);
  const wanders = actions.filter(({ type }) => type === "char_wander").map(({ args }) => args);
  expect(wanders).toHaveLength(5);
  for (const [slug, , left] of wanders) {
    expect(created).toContain(slug);
    expect(Number(left)).toBeGreaterThan(2);
  }
});
