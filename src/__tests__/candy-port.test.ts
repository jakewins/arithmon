import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { ActionDef, EventContext, EventDef } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

const APOLOGY = "spyder_candyinn_monk6";
const POTION = { type: "add_item", args: ["potion"] };
/** As long as a text at least stays. The fade is shorter. */
const WAIT: ActionDef = { type: "wait", args: ["1"] };
const isSilent = ({ type, args }: ActionDef) =>
  (type === "translated_dialog" && args[0] !== APOLOGY) || type === "set_bubble" || type === "wait";

/** The events of the bee without what is seen. Each apology is a potion, so that it can be counted. */
const beeEvents = loadEventsFromYaml(
  readFileSync("public/assets/events/spyder_candy_inn2.yaml", "utf8"),
)
  .filter(({ name }) => /^(Bee Event|Talk Monk Allergic)/.test(name))
  .map(
    (event): EventDef => ({
      ...event,
      actions: event.actions
        .filter((action) => !isSilent(action))
        .flatMap((action) =>
          action.type === "translated_dialog" ? [{ ...action, ...POTION }, WAIT] : [action],
        ),
    }),
  );

/** The scene from the answer at the monk's side to its end, over the map change. */
function getStung(answers: Record<string, string>): void {
  const { gameVariables } = session.player;
  for (const [name, value] of Object.entries(answers)) gameVariables.set(name, value);
  const context: EventContext = {
    scene: {} as Phaser.Scene,
    session,
    player: { tileX: 1, tileY: 5, facing: "up" },
    variables: gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
  let engine = new EventEngine(beeEvents);
  for (let frame = 0; frame < 200; frame++) {
    engine.update(context, 0.016);
    const { pendingTeleport } = context.controls;
    // The fade takes some frames, and the events go on in them.
    if (!pendingTeleport || frame < 30) continue;
    Object.assign(context.player, { tileX: pendingTeleport.tileX, tileY: pendingTeleport.tileY });
    context.controls = { locked: false };
    engine = new EventEngine(beeEvents);
  }
}

// baseline/event/bee-sting
describe("the bee in the inn of Candy Port", () => {
  beforeEach(() => {
    resetSession();
    session.player.monsters = [Monster.spawn("rockitten", 30)];
  });

  it.each([
    [{ allergicbee: "no" }, [], ["cureall", "restoration"]],
    [
      { allergicbee: "yes", beereaction: "spyder_allergic_mild", beeevent: "start" },
      ["Tumbleworm 15"],
      [],
    ],
    [
      { allergicbee: "yes", beereaction: "spyder_allergic_severe", beeevent: "start" },
      ["Tumblebee 20"],
      [],
    ],
  ])("after %o the monk says sorry once and gives one present", (answers, monsters, items) => {
    getStung(answers as Record<string, string>);
    const { inventory, gameVariables } = session.player;
    const party = session.player.monsters.map(({ name, level }) => `${name} ${level}`);
    expect(party).toEqual(["Rockitten 30", ...monsters]);
    expect([...inventory].sort()).toEqual(
      [...items.map((item) => [item, 1]), ["potion", 1]].sort(),
    );
    expect(gameVariables.get("beeevent")).toBe("end");
  });
});
