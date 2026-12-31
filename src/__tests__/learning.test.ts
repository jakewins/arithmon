import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { xpForLevel } from "../game/combat/formula";
import { ITEMS } from "../game/data/items";
import { MONSTERS } from "../game/data/monsters";
import { TECHNIQUES } from "../game/data/techniques";
import { readyCampaignEvents } from "../game/event/campaignEvents";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { createAction, createCondition } from "../game/event/registry";
import type { EventContext, EventDef } from "../game/event/types";
import { addItem, getItemCount } from "../game/item/inventory";
import { canUseItem, useItem } from "../game/item/use";
import { Monster } from "../game/model/Monster";
import { withTooManyTechniques } from "../game/model/party";
import { loadGame, resetGame, saveGame } from "../game/save";
import { session } from "../game/session";
import { MemoryStorage } from "./_memoryStorage";

const here = { mapKey: "spyder_paper_town", tileX: 20, tileY: 13, facing: "down" };
const slugs = (monster: Monster) => monster.techniques.map(({ slug }) => slug);
const OLD = ["bullet", "staticField", "shuriken", "clampOn"];

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  resetGame();
});

function forget(monster: Monster, slug: string): void {
  const { gameVariables } = session.player;
  gameVariables.set("chosen_tech", `${monster.id} ${slug}`);
  const ctx = { session, variables: gameVariables } as unknown as EventContext;
  createAction("remove_tech", ["chosen_tech"]).start(ctx);
  expect(gameVariables.get("chosen_tech")).toBeUndefined();
}

const mustChoose = () =>
  createCondition("check_max_tech", ["player"]).test({ session } as EventContext, {} as EventDef);

function nutAt10(): Monster {
  const nut = Monster.spawn("nut", 9);
  session.player.monsters = [Monster.spawn("rockitten", 5), nut];
  expect(slugs(nut)).toEqual(OLD);
  expect(mustChoose()).toBe(false);
  nut.addXp(xpForLevel(10) - nut.totalXp);
  return nut;
}

// baseline/ui/learn-technique
describe("a fifth technique", () => {
  it.each([
    ["staticField", ["bullet", "shuriken", "clampOn", "muddle"]],
    ["muddle", OLD],
  ])("comes on top until the player forgets %s, also after a save", (slug, left) => {
    let nut = nutAt10();
    expect(slugs(nut)).toEqual([...OLD, "muddle"]);
    saveGame(1, here);
    loadGame(1);
    expect(mustChoose()).toBe(true);
    nut = withTooManyTechniques(session.player.monsters)!;
    forget(nut, slug);
    expect(mustChoose()).toBe(false);
    saveGame(1, here);
    loadGame(1);
    expect(slugs(session.player.monsters[1])).toEqual(left);
  });

  it("is asked about after the battle, not below its menu", () => {
    nutAt10();
    const file = new URL("../../public/assets/events/spyder.yaml", import.meta.url);
    const [question] = readyCampaignEvents(loadEventsFromYaml(readFileSync(file, "utf8"))).filter(
      ({ name }) => name === "Check Max Moves",
    );
    const actions = [{ type: "set_variable", args: ["asked:yes"] }];
    const engine = new EventEngine([{ ...question, actions }]);
    const { gameVariables: variables } = session.player;
    const scene = { scene: { key: "OverworldScene" } };
    const ctx = { scene, session, variables, controls: {} } as unknown as EventContext;
    engine.runUnder(ctx, "MainCombatMenuState");
    expect(variables.get("asked")).toBeUndefined();
    engine.update(ctx, 1 / 60);
    expect(variables.get("asked")).toBe("yes");
  });

  it("is asked about before an evolution", () => {
    const nut = nutAt10();
    nut.hasNewLevel = true;
    const wantsToEvolve = () =>
      createCondition("check_evolution", ["player"]).test(
        { session } as EventContext,
        {} as EventDef,
      );
    expect(wantsToEvolve()).toBe(false);
    forget(nut, "muddle");
    expect(wantsToEvolve()).toBe(true);
  });

  it("is asked about once for each one too many", () => {
    const nut = nutAt10();
    nut.techniques.push(TECHNIQUES.avalanche);
    forget(nut, "bullet");
    expect(mustChoose()).toBe(true);
    forget(nut, "muddle");
    expect(slugs(nut)).toEqual(["staticField", "shuriken", "clampOn", "avalanche"]);
  });
});

// baseline/item/tm_avalanche. Upstream uses it up also if the monster does not keep the technique.
describe("a technique machine", () => {
  const machine = ITEMS.tm_avalanche;
  const left = () => getItemCount(session.player.inventory, machine.slug);

  it("is for the kinds with one of its tags that do not know it yet", () => {
    const rockitten = Monster.spawn("rockitten", 5);
    expect(canUseItem(machine, rockitten)).toBe(true);
    expect(canUseItem(machine, Monster.spawn("budaye", 5))).toBe(false);
    rockitten.techniques.push(TECHNIQUES.avalanche);
    expect(canUseItem(machine, rockitten)).toBe(false);
    const frost = Object.values(MONSTERS).filter(({ types }) => types.includes("frost"));
    const canShield = Object.keys(MONSTERS).filter((slug) =>
      canUseItem(ITEMS.tm_ice_shield, Monster.spawn(slug, 1)),
    );
    expect(canShield).toEqual(frost.map(({ slug }) => slug));
  });

  it("is used up at once if there is a place", () => {
    const rockitten = Monster.spawn("rockitten", 5);
    session.player.monsters = [rockitten];
    addItem(session.player.inventory, machine.slug);
    expect(useItem(machine, rockitten, session.player.inventory)).toEqual({
      message: "It worked!",
    });
    expect(slugs(rockitten)).toContain("avalanche");
    expect(left()).toBe(0);
    expect(mustChoose()).toBe(false);
  });

  it.each([
    ["boulder", 0],
    ["avalanche", 1],
  ])("after the monster forgets %s, %i are left", (slug, count) => {
    const rockitten = Monster.spawn("rockitten", 9);
    session.player.monsters = [rockitten];
    addItem(session.player.inventory, machine.slug);
    expect(useItem(machine, rockitten, session.player.inventory)).toEqual({});
    expect(left()).toBe(1);
    forget(rockitten, slug);
    expect(rockitten.techniques).toHaveLength(4);
    expect(slugs(rockitten)).not.toContain(slug);
    expect(left()).toBe(count);
  });
});
