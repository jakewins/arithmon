import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CombatMachine, type CombatEvent } from "../game/combat/machine";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import type { EventContext, EventDef } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

interface Launched {
  playerMonster: Monster;
  enemyMonster: Monster;
  party: Monster[];
  enemyParty: Monster[];
  trainerName: string;
  watchedName: string;
}

/** Stands in for the scenes: `finish` ends the battle as CombatScene does. */
function setUp(events: EventDef[], here = ["chad", "brad"]) {
  const combat = Object.assign(new EventEmitter(), { data: new Map(), events: new EventEmitter() });
  const launched: Launched[] = [];
  const ctx = {
    scene: {
      scene: {
        pause() {},
        launch: (_: string, data: Launched) => launched.push(data),
        get: () => combat,
      },
    },
    session,
    player: { tileX: 1, tileY: 1, facing: "left" },
    variables: session.player.gameVariables,
    npcs: new Map(here.map((slug) => [slug, {}])),
    controls: { locked: false },
  } as unknown as EventContext;
  const engine = new EventEngine(events);
  const step = () => engine.update(ctx, 1 / 60);
  step();
  return {
    launched,
    finish(outcome: string) {
      combat.data.set("outcome", outcome);
      combat.events.emit("shutdown");
      step();
    },
  };
}

const variable = (name: string) => session.player.gameVariables.get(name);
const setParty = (slug: string, ...party: Monster[]) => session.npcParties.set(slug, party);

beforeEach(() => {
  resetSession();
  for (const key of Object.keys(session.player.gameVariables.toRecord())) {
    session.player.gameVariables.remove(key);
  }
  session.player.monsters = [Monster.spawn("rockitten", 5)];
  setParty("chad", Monster.spawn("boxali", 24));
  setParty("brad", Monster.spawn("sumchon", 24));
});

describe("start_battle with two characters", () => {
  const FIGHT = loadEventsFromYaml(`events:
    Fight:
      conditions: [not variable_set on:yes]
      actions: ["start_battle chad,brad", set_variable on:yes]`);

  it("puts the first in the player's place", () => {
    const { launched } = setUp(FIGHT);
    expect(launched).toHaveLength(1);
    expect(launched[0].party).toBe(session.npcParties.get("chad"));
    expect(launched[0].enemyParty).toBe(session.npcParties.get("brad"));
  });

  it.each([
    { outcome: "win", winner: "chad", loser: "brad" },
    { outcome: "lose", winner: "brad", loser: "chad" },
    { outcome: "draw", winner: undefined, loser: undefined },
  ])("tells who won, and nothing else changes: $outcome", ({ outcome, winner, loser }) => {
    // Also a player whose monsters have all fainted has lost nothing.
    session.player.monsters[0].currentHp = 0;
    session.player.gameVariables.set("battle_last_result", "won");
    session.player.gameVariables.set("battle_last_winner", "player");
    const [chad] = session.npcParties.get("chad")!;
    chad.currentHp = 1;

    const { finish } = setUp(FIGHT);
    finish(outcome);
    expect(variable("battle_last_winner")).toBe(winner);
    expect(variable("battle_last_loser")).toBe(loser);
    expect(variable("battle_last_result")).toBe("won");
    expect(variable("on")).toBe("yes");
    expect(session.battleResults).toEqual([]);
    expect(session.player.monsters[0].currentHp).toBe(0);
    // Upstream leaves the wounds to the event. After a draw no event heals.
    expect(session.npcParties.get("chad")).toEqual([chad]);
    expect(chad.currentHp).toBe(outcome === "draw" ? chad.maxHp : 1);
  });

  it.each([
    { why: "one is not here", here: ["chad"], health: 100 },
    { why: "one has fainted", here: ["chad", "brad"], health: 0 },
  ])("goes on without a battle if $why", ({ here, health }) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    session.npcParties.get("brad")![0].currentHp = health;
    expect(setUp(FIGHT, here).launched).toEqual([]);
    expect(variable("on")).toBe("yes");
  });
});

describe("a watched battle", () => {
  function watch(party: Monster[], enemyParty: Monster[]) {
    const machine = new CombatMachine(
      party[0],
      enemyParty[0],
      party,
      undefined,
      false,
      enemyParty,
      "Brad",
      0,
    );
    machine.isWatched = true;
    machine.playerName = "Chad";
    const events: CombatEvent[] = machine.intro();
    while (machine.state === "DECISION") {
      const turn = machine.watchTurn();
      for (const { apply } of turn) apply?.();
      events.push(...turn);
    }
    return { machine, events };
  }

  it("ends by itself, with every monster of either side, for free and for nothing", () => {
    const spawn = () => [Monster.spawn("rockat", 35), Monster.spawn("nut", 20)];
    const sides = [spawn(), spawn()];
    const xp = sides.flat().map((m) => m.totalXp);
    const { machine, events } = watch(sides[0], sides[1]);
    expect(machine.state).toBe("END");
    expect(machine.darkPower).toBe(0);
    expect(machine.prize).toBe(0);
    expect(sides.flat().map((m) => m.totalXp)).toEqual(xp);
    expect(events.filter(({ music }) => music)).toEqual([]);
    const sentOut = events.filter(({ type }) => type === "swap_in").map(({ message }) => message);
    expect(sentOut.length).toBeGreaterThan(0);
    for (const message of sentOut) expect(message).toMatch(/^(Chad|Brad) sent out Nut!$/);
    if (machine.outcome === "win") {
      expect(machine.endText()).toBe("Chad has won!\nBrad has been defeated!");
    }
  });

  it("is a draw after a while if neither can hurt the other", () => {
    const sides = [Monster.spawn("nut", 5), Monster.spawn("nut", 5)];
    for (const monster of sides) monster.techniques = [];
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    for (const monster of sides) Object.defineProperty(monster, "maxHp", { value: 1e6 });
    for (const monster of sides) monster.currentHp = 1e6;
    const { machine } = watch([sides[0]], [sides[1]]);
    vi.restoreAllMocks();
    expect(machine.outcome).toBe("draw");
    expect(machine.endText()).toBe("Nobody has won!");
  });
});
