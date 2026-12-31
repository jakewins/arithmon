import { beforeEach, describe, expect, it } from "vitest";
import { TECHNIQUES } from "../game/data/techniques";
import { MONSTERS } from "../game/data/monsters";
import { createAction, createCondition } from "../game/event/registry";
import type { EventContext, EventDef } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { loadGame, resetGame, saveGame } from "../game/save";
import type { TechniquesSceneData } from "../game/scenes/TechniquesScene";
import { session } from "../game/session";
import { leaveClosedParts } from "../game/world/rescue";
import "../game/event/engine";
import { MemoryStorage } from "./_memoryStorage";

let monster: Monster;

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
  monster = Monster.spawn("rockitten", 20);
  session.player.monsters = [monster];
  session.player.gameVariables.set("chosen", monster.id);
});

/** Runs an action that opens the list of techniques. `exchange` is what the player does there. */
function run(type: string, args: string[], exchange?: [string, string]): void {
  const launch = (_key: string, { onExchange }: TechniquesSceneData) => {
    if (exchange) onExchange!(TECHNIQUES[exchange[0]], TECHNIQUES[exchange[1]]);
  };
  const events = { once: (_name: string, onClose: () => void) => onClose() };
  const scene = { pause() {}, resume() {}, launch, get: () => ({ events }) };
  const variables = session.player.gameVariables;
  createAction(type, args).start({
    scene: { scene },
    session,
    variables,
  } as unknown as EventContext);
}

const known = () => monster.techniques.map(({ slug }) => slug);

describe("bringing back a technique", () => {
  // baseline/event/dojo-relearn
  const before = ["boulder", "mudslide", "assault", "thunderball"];

  it("offers what the monster lacks by its level, and Struggle", () => {
    expect(known()).toEqual(before);
    const kept = monster.techniques.slice(1);
    expect(monster.learnable(kept).map(({ slug }) => slug)).toEqual(["ram", "boulder", "struggle"]);
  });

  it.each([
    ["exchanges one", 1000, ["boulder", "ram"], [...before.slice(1), "ram"], 800, "yes"],
    ["works with just enough", 200, ["boulder", "ram"], [...before.slice(1), "ram"], 0, "yes"],
    ["changes nothing without the money", 199, ["boulder", "ram"], before, 199, undefined],
    ["changes nothing after going back", 1000, undefined, before, 1000, undefined],
  ])("%s", (_name, money, exchange, techniques, left, done) => {
    session.player.money = money;
    run(
      "dojo_method",
      ["chosen", "technique", "200", "done"],
      exchange as [string, string] | undefined,
    );
    expect(known()).toEqual(techniques);
    expect(session.player.money).toBe(left);
    expect(session.player.gameVariables.get("done")).toBe(done);
  });
});

describe("another taste", () => {
  it.each(["warm", "cold"] as const)("of the kind %s", (kind) => {
    const { traits } = monster;
    session.player.money = 60;
    run("change_taste", ["chosen", kind, "random", "50"]);
    expect(monster.traits[kind]).not.toBe(traits[kind]);
    expect({ ...monster.traits, [kind]: traits[kind] }).toEqual(traits);
    expect(session.player.money).toBe(10);

    const changed = monster.traits;
    run("change_taste", ["chosen", kind, "random", "50"]);
    expect(monster.traits).toEqual(changed);
    expect(session.player.money).toBe(10);
  });
});

describe("the form before", () => {
  it("is there for each kind that can morph", () => {
    for (const { slug, evolutions } of Object.values(MONSTERS)) {
      for (const { species } of evolutions) {
        expect(MONSTERS[species].evolvesFrom, species).toContain(slug);
      }
    }
    const forms = Object.values(MONSTERS).flatMap(({ evolvesFrom }) => evolvesFrom);
    expect(forms.filter((slug) => !MONSTERS[slug])).toEqual([]);
  });

  it("keeps all but the kind and its stats, also in a save", () => {
    monster.name = "Rocky";
    monster.changeBond(30);
    monster.acquisition = "traded";
    monster.totalXp += 5;
    const kept = () => {
      const { name, level, traits, techniques, totalXp, bond, acquisition } =
        session.player.monsters[0];
      return { name, level, traits, techniques, totalXp, bond, acquisition };
    };
    const [before, { maxHp }] = [kept(), monster];
    monster.evolveInto("rockat");
    const here = { mapKey: "spyder_dojo1", tileX: 4, tileY: 6, facing: "up" };
    saveGame(1, here);
    loadGame(1);
    session.player.monsters[0].evolveInto(MONSTERS.rockat.evolvesFrom[0]);
    expect(session.player.monsters[0]).toMatchObject({ slug: "rockitten", maxHp });
    expect(kept()).toEqual(before);
  });
});

it("an old save in the dojo without the pass goes on in Flower City", () => {
  const saved = { mapKey: "spyder_dojo4", tileX: 5, tileY: 6, facing: "down" };
  expect(leaveClosedParts(saved, session.player).mapKey).toBe("spyder_flower_city");
  session.player.inventory.set("dojo_pass", 1);
  expect(leaveClosedParts(saved, session.player)).toBe(saved);
});

describe("Master Wan", () => {
  const monks = ["iroh", "yangchen", "kataro", "sokka", "toph"].map(
    (name) => `spyder_dojo_${name}`,
  );

  it.each([
    [0, false],
    [4, false],
    [5, true],
  ])("with %i monks beaten: ready is %s", (count, isReady) => {
    session.battleResults = monks.slice(0, count).map((opponent) => ({
      opponent,
      outcome: "won",
      location: "spyder_dojo2",
      turns: 1,
      timestamp: 0,
    }));
    const condition = createCondition("battle_outcome", ["player", "won", monks.join(":")]);
    expect(condition.test({ session } as EventContext, {} as EventDef)).toBe(isReady);
  });
});
