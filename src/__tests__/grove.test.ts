import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { MUSIC_FILES } from "../game/data/audio";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext, EventDef } from "../game/event/types";
import { createKennel, SHELTER } from "../game/model/kennels";
import { Monster } from "../game/model/Monster";
import { loadGame, resetGame, saveGame } from "../game/save";
import type { PickMonsterSceneData } from "../game/scenes/PickMonsterScene";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";

const eventsOf = (map: string) =>
  loadEventsFromYaml(readFileSync(`public/assets/events/${map}.yaml`, "utf8"));
const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
});

it("Route D has a tune that we ship", () => {
  const { actions } = eventsOf("spyder_routed").find(({ name }) => name === "Play Music")!;
  expect(MUSIC_FILES[actions[0].args[0]]).toBeTruthy();
});

/** The events about RUFF, without what is said. To speak with the boy is to run them, and the answer is yes. */
const ruffEvents = eventsOf("spyder_dryadsgrove")
  .filter(({ name }) => ["Ruff Yes", "Ruff Party Yes", "Return Ruff Yes"].includes(name))
  .map(
    (event): EventDef => ({
      ...event,
      conditions: event.conditions.filter(({ type }) => type !== "char_facing_char"),
      actions: event.actions
        .filter(({ type }) => type !== "translated_dialog")
        .map((action) =>
          action.type === "translated_dialog_choice"
            ? { ...action, type: "set_variable", args: ["returnruff:yes"] }
            : action,
        ),
    }),
  );

const party = () => session.player.monsters.map(({ name, level }) => `${name} ${level}`);
const variables = () => session.player.gameVariables;

/** Speaks once. `picks` is false if the player closes the list. Returns the names that could be picked, for each list. */
function talk(picks = true): string[][] {
  const lists: string[][] = [];
  const launch = (_key: string, { canPick, onPick }: PickMonsterSceneData) => {
    const fitting = session.player.monsters.filter(canPick);
    lists.push(fitting.map(({ name }) => name));
    if (picks) onPick(fitting[0]);
  };
  const scene = {
    pause() {},
    resume() {},
    launch,
    get: () => ({ events: { once: (_name: string, onClose: () => void) => onClose() } }),
  };
  const context: EventContext = {
    scene: { scene } as unknown as Phaser.Scene,
    session,
    player: { tileX: 25, tileY: 31, facing: "up" },
    variables: variables(),
    interactPressed: true,
    playerMoved: false,
    npcs: new Map(),
    controls: { locked: false },
  };
  const engine = new EventEngine(ruffEvents);
  engine.update(context, 0.016);
  context.interactPressed = false;
  for (let frame = 0; frame < 20; frame++) engine.update(context, 0.016);
  return lists;
}

function takeRuff() {
  variables().set("ruff", "yes");
  talk();
}

describe("RUFF", () => {
  beforeEach(() => {
    session.player.monsters = [Monster.spawn("rockitten", 30), Monster.spawn("wolffsky", 25)];
    session.player.monsters[1].name = "RUFF";
    takeRuff();
  });

  const ruff = () => session.player.monsters.find(({ owner }) => owner)!;

  it("goes back once, and the player's own Wolffsky stays", () => {
    expect(party()).toEqual(["Rockitten 30", "RUFF 25", "RUFF 10"]);
    expect(talk()).toEqual([["RUFF"]]);
    expect(party()).toEqual(["Rockitten 30", "RUFF 25"]);
    expect(variables().get("returnruff")).not.toBe("yes");
    expect(talk()).toEqual([]);
  });

  it("stays if the player closes the list, and can go back later", () => {
    expect(talk(false)).toHaveLength(1);
    expect(party()).toHaveLength(3);
    expect(talk()).toHaveLength(1);
    expect(party()).toEqual(["Rockitten 30", "RUFF 25"]);
  });

  it("is known after the box, another name, a change of kind, a save and a load", () => {
    const { monsters } = session.player;
    createKennel(session.kennels, SHELTER);
    ruff().name = "Bello";
    ruff().evolveInto("bolt");
    session.kennels[SHELTER].monsters.push(monsters.pop()!);
    saveGame(1, here);
    loadGame(1);
    expect(talk()).toEqual([]);
    session.player.monsters.push(session.kennels[SHELTER].monsters.pop()!);
    saveGame(1, here);
    loadGame(1);
    expect(talk()).toEqual([["Bello"]]);
    expect(party()).toEqual(["Rockitten 30", "RUFF 25"]);
  });

  it("is not asked for once the player has let it go", () => {
    session.player.monsters.pop();
    expect(talk()).toEqual([]);
    expect(party()).toEqual(["Rockitten 30", "RUFF 25"]);
  });

  it("is not asked for if it is the only one with the player", () => {
    session.player.monsters = [ruff()];
    expect(talk()).toEqual([]);
  });

  it("frees a player whose answer is still open, without RUFF", () => {
    session.player.monsters.pop();
    variables().set("returnruff", "yes");
    expect(talk()).toEqual([]);
    expect(party()).toHaveLength(2);
    expect(variables().get("returnruff")).not.toBe("yes");
  });
});

it("RUFF goes to the box if the party is full, and is still the boy's", () => {
  session.player.monsters = Array.from({ length: 6 }, () => Monster.spawn("nut", 20));
  takeRuff();
  expect(session.kennels[SHELTER].monsters).toMatchObject([
    { name: "RUFF", owner: "spyder_dryadsgrove_boy", acquisition: "traded" },
  ]);
});
