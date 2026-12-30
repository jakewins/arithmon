import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { ActionDef, EventContext, EventDef } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

const read = (file: string) =>
  loadEventsFromYaml(readFileSync(`public/assets/events/${file}.yaml`, "utf8"));

let said: string[] = [];
/** What the player answers, in this order. */
let answers: string[] = [];

registerAction("test_say", ([key]) => ({
  type: "test_say",
  done: true,
  start: () => said.push(key),
  update() {},
  cleanup() {},
}));
registerAction("test_answer", ([variable]) => ({
  type: "test_answer",
  done: true,
  start: () => session.player.gameVariables.set(variable, answers.shift()!),
  update() {},
  cleanup() {},
}));

/** The windows and the walks need a screen. */
function withoutScreen({ type, args }: ActionDef): ActionDef[] {
  if (type === "translated_dialog") return [{ type: "test_say", args }];
  if (type === "translated_dialog_choice") return [{ type: "test_answer", args: [args[1]] }];
  return ["char_face", "play_sound"].includes(type) ? [] : [{ type, args }];
}

const events: EventDef[] = [
  ...read("spyder").filter(({ name }) => name.startsWith("Cathedral")),
  ...read("spyder_cathedral"),
].map((event) => ({ ...event, actions: event.actions.flatMap(withoutScreen) }));

const controls = { locked: false };

function talkToNurse(answer: "yes" | "no"): string[] {
  said = [];
  answers = [answer];
  const engine = new EventEngine(events);
  const ctx = {
    scene: { scene: { key: "OverworldScene" } },
    session,
    player: { tileX: 5, tileY: 6, facing: "up" },
    variables: session.player.gameVariables,
    interactPressed: false,
    npcs: new Map(),
    controls,
  } as unknown as EventContext;
  engine.update(ctx, 0.05);
  engine.update({ ...ctx, interactPressed: true }, 0.05);
  for (let frame = 0; frame < 80; frame++) engine.update(ctx, 0.05);
  expect(controls.locked).toBe(false);
  return said;
}

const isHealthy = () =>
  session.player.monsters.every((m) => m.currentHp === m.maxHp && m.status.length === 0);

function hurt(points: number): void {
  session.player.monsters[0].currentHp -= points;
  session.player.monsters[1].status = [{ slug: "poisoned", turnsRemaining: 2 }];
}

beforeEach(() => {
  resetSession();
  controls.locked = false;
  session.player.monsters = [Monster.spawn("rockitten", 5), Monster.spawn("nut", 8)];
});

// Upstream takes money, writes bills and buys monsters. Free on purpose: STORY-0262.
describe("the nurse", () => {
  it.each([
    { money: 500, bill: 0 },
    { money: 0, bill: 0 },
    { money: 0, bill: 400 },
  ])("heals for free with $money dollars and an old bill of $bill", ({ money, bill }) => {
    session.player.money = money;
    talkToNurse("no"); // The first visit makes an empty bill.
    session.bills.bill_cathedral = bill;
    for (let visit = 0; visit < 2; visit++) {
      hurt(27);
      expect(talkToNurse("no")).toEqual(["spyder_billing_cathedral1"]);
      expect(isHealthy()).toBe(false);
      expect(talkToNurse("yes")).toEqual([
        "spyder_billing_cathedral1",
        "spyder_billing_cathedral6",
      ]);
      expect(isHealthy()).toBe(true);
    }
    expect([session.player.money, session.bills.bill_cathedral]).toEqual([money, bill]);
    expect(session.player.monsters).toHaveLength(2);
  });
});
