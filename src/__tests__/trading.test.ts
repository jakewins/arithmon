import { beforeEach, describe, expect, it } from "vitest";
import { experienceFor } from "../game/combat/formula";
import { applyStatus } from "../game/combat/statusHandler";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { loadGame, resetGame, saveGame } from "../game/save";
import type { PickMonsterSceneData } from "../game/scenes/PickMonsterScene";
import type { TradeSceneData } from "../game/scenes/TradeScene";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";

const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
  session.player.monsters = [
    Monster.spawn("rockitten", 12),
    Monster.spawn("budaye", 20),
    Monster.spawn("budaye", 7),
    Monster.spawn("rockat", 30),
  ];
});

const party = () => session.player.monsters.map((m) => `${m.slug} ${m.level}`);
const variable = (name: string) => session.player.gameVariables.get(name);

/** Runs actions as one event. `pick` is a slot, or null to go back. Returns the slots that the player could pick. */
function run(actions: string[], pick: number | null, saysYes = true): number[] | undefined {
  let slots: number[] | undefined;
  const launch = (key: string, data: PickMonsterSceneData | TradeSceneData) => {
    if ("canPick" in data) {
      const { monsters } = session.player;
      slots = monsters.flatMap((monster, i) => (data.canPick(monster) ? [i] : []));
      if (pick !== null) data.onPick(monsters[pick]);
      else expect(data.canGoBack, key).toBe(true);
    } else if (saysYes) {
      data.onTrade();
    }
  };
  const events = { once: (_name: string, onClose: () => void) => onClose() };
  const scene = { pause() {}, resume() {}, launch, get: () => ({ events }) };
  const yaml = `events:\n  Run:\n    conditions: [not variable_set never:yes]\n    actions:\n${actions.map((a) => `      - ${a}\n`).join("")}`;
  const context: EventContext = {
    scene: { scene } as unknown as Phaser.Scene,
    session,
    player: { tileX: 1, tileY: 1, facing: "left" },
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
  new EventEngine(loadEventsFromYaml(yaml)).update(context, 0.016);
  return slots;
}

describe("get_player_monster", () => {
  it.each([
    ["chosen,slug,budaye", [1, 2]],
    ["chosen,slug,rockat:rockitten", [0, 3]],
    ["chosen,evolution_stage,stage1", [3]],
    ["chosen", [0, 1, 2, 3]],
  ])("%s", (args, slots) => {
    expect(run([`get_player_monster ${args}`], slots[0])).toEqual(slots);
    expect(variable("chosen")).toBe(session.player.monsters[slots[0]].id);
  });

  it("tells going back from having nothing to choose", () => {
    run(["get_player_monster chosen,slug,budaye"], null);
    expect(variable("chosen")).toBe("no_choice");
    expect(run(["get_player_monster chosen,slug,agnite"], 0)).toBeUndefined();
    expect(variable("chosen")).toBe("no_options");
  });
});

describe("trading", () => {
  const TRADE = [
    "get_player_monster budaye,slug,budaye",
    "trading budaye,conileaf",
    "set_variable traded:yes",
  ];

  it("puts the new monster in the place of the chosen one, for good", () => {
    const [kept, , sent] = session.player.monsters;
    sent.currentHp = 1;
    for (const monster of [kept, sent]) applyStatus(monster, "poison");
    run(TRADE, 2);
    expect(party()).toEqual(["rockitten 12", "budaye 20", "conileaf 7", "rockat 30"]);
    expect(variable("traded")).toBe("yes");
    expect(session.monsterRegistry.caught.has("conileaf")).toBe(true);

    const [other, , mine] = session.player.monsters;
    const own = Monster.spawn("conileaf", 7).techniques;
    const facts = {
      status: null,
      techniques: own,
      acquisition: "traded",
      bond: 10,
      currentHp: mine.maxHp,
      traits: mine.traits,
    };
    expect(mine).toMatchObject(facts);
    saveGame(1, here);
    resetGame();
    loadGame(1);
    const loaded = session.player.monsters[2];
    expect(loaded).toMatchObject({ slug: "conileaf", level: 7, ...facts });
    expect(session.player.monsters[0].status?.slug).toBe("poison");
    const loser = Monster.spawn("nut", 20);
    expect(experienceFor(loser, loaded, 1)).toBe(Math.floor(experienceFor(loser, other, 1) * 1.5));
  });

  it.each([
    ["the player goes back in the party", null, true],
    ["the player answers NO", 1, false],
  ])("changes nothing if %s, and the event ends there", (_name, pick, saysYes) => {
    const before = [...session.player.monsters];
    run(TRADE, pick, saysYes);
    expect(session.player.monsters).toEqual(before);
    expect(variable("traded")).toBeUndefined();
  });
});
