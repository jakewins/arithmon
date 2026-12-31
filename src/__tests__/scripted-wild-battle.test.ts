import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setClock } from "../game/clock";
import type { CombatOutcome } from "../game/combat/machine";
import { EventEngine } from "../game/event/engine";
import { loadEventsFromYaml } from "../game/event/loader";
import { registerAction } from "../game/event/registry";
import type { EventContext, NpcState } from "../game/event/types";
import { Monster } from "../game/model/Monster";
import { resetSession, session } from "../game/session";

// From baseline/mechanic/scripted-wild-battle.

const readEvents = (map: string) =>
  loadEventsFromYaml(readFileSync(`public/assets/events/${map}.yaml`, "utf8"));

/** Stands in for the battle scene: `end` closes it, as its shutdown does. */
let end: (() => void) | undefined;
let outcome: CombatOutcome;
const launch = vi.fn();
const scene = {
  scene: {
    key: "OverworldScene",
    pause: vi.fn(),
    launch,
    get: () => ({
      events: { once: (_: string, onEnd: () => void) => (end = onEnd) },
      data: { get: (key: string) => (key === "outcome" ? outcome : undefined) },
    }),
  },
} as unknown as Phaser.Scene;

let said: string[] = [];

function makeContext(npc: string, tileX: number, tileY: number): EventContext {
  const sprite = { destroy: vi.fn(), setFrame: vi.fn() } as unknown as Phaser.GameObjects.Sprite;
  const npcs = new Map<string, NpcState>([
    [npc, { slug: npc, tileX, tileY, facing: "down", sprite }],
  ]);
  return {
    scene,
    session,
    player: { tileX: tileX - 1, tileY, facing: "right" },
    variables: session.player.gameVariables,
    interactPressed: false,
    playerMoved: false,
    npcs,
    controls: { locked: false },
  };
}

const variable = (name: string) => session.player.gameVariables.get(name);

function faint(): void {
  for (const monster of session.player.monsters) monster.currentHp = 0;
}

beforeEach(() => {
  resetSession();
  for (const key of Object.keys(session.player.gameVariables.toRecord())) {
    session.player.gameVariables.remove(key);
  }
  session.player.monsters = [Monster.spawn("rockitten", 80)];
  end = undefined;
  outcome = "win";
  launch.mockClear();
  said = [];
  // Texts close at once here.
  registerAction("translated_dialog", ([key]) => ({
    ...{ type: "translated_dialog", done: true, update() {}, cleanup() {} },
    start: () => void said.push(key),
  }));
});

afterEach(() => {
  setClock();
  vi.restoreAllMocks();
});

describe("wild_encounter", () => {
  function meet(map: string, eventName: string, ctx: EventContext) {
    const engine = new EventEngine(readEvents(map).filter(({ name }) => name === eventName));
    engine.update({ ...ctx, interactPressed: true }, 1 / 60);
    return () => engine.update(ctx, 1 / 60);
  }

  it.each([
    ["won, caught or fled", () => {}, ["spyder_scoop_lapinou1", "spyder_scoop_lapinou2"]],
    ["lost, when the journey hides the text", faint, ["spyder_scoop_lapinou1"]],
  ])("goes on after a battle that was %s", (_, finish, texts) => {
    const ctx = makeContext("spyder_scoop_lapinoua", 2, 4);
    const update = meet("spyder_scoop4", "Talk LapinouA", ctx);
    const { enemyMonster } = launch.mock.calls[0][1];
    expect(enemyMonster).toMatchObject({ slug: "lapinou", level: 30, expModifier: 3 });
    update();
    expect(variable("scooplapinoua")).toBeUndefined();

    finish();
    end!();
    update();
    expect(variable("scooplapinoua")).toBe("yes");
    expect(ctx.npcs.size).toBe(0);
    expect(said).toEqual(texts);
  });

  it("does not start for a fainted team, and the monster stays", () => {
    faint();
    const ctx = makeContext("spyder_drokoro", 13, 4);
    meet("spyder_dragonscave", "Get Drokoro", ctx)();
    expect(launch).not.toHaveBeenCalled();
    expect(variable("dragonscavedrokoro")).toBeUndefined();
    expect(ctx.npcs.has("spyder_drokoro")).toBe(true);
  });

  it.each<[CombatOutcome, string]>([
    ["win", "done"],
    ["fled", "yes"],
    ["lose", "yes"],
    ["draw", "yes"],
  ])("after the Kernel with %s, the quest is: %s", (result, quest) => {
    session.player.gameVariables.set("kernelquest", "yes");
    const update = meet("spyder_datacenter", "PC2", makeContext("kernel", 7, 3));
    update();
    outcome = result;
    if (result === "lose" || result === "draw") faint();
    end!();
    update();
    expect(variable("kernelquest")).toBe(quest);
  });
});

describe("the computers of the data centre", () => {
  it.each([
    [4, "lightest", "woodoor", "snokari", 5],
    [5, "binary144", "drokoro", "shammer", 6],
    [6, "binary77", "ruption", "shybulb", 7],
    [7, "tallest", "pythock", "snarlon", 3],
    [8, "smallest", "squink", "ignibus", 4],
    [9, "heaviest", "mauai", "jemuar", 1],
    [10, "binary193", "statursus", "baobaraffe", 2],
  ])("computer %i takes a wrong answer, then the right one, once", (pc, name, wrong, right, n) => {
    const events = readEvents("spyder_datacenter").filter((e) => e.name.startsWith(`PC${pc} `));
    const engine = new EventEngine(events);
    const ctx = makeContext(`spyder_datacenter_s${n}`, 1, 1);
    const answer = (monster: string) => {
      session.player.gameVariables.set(name, monster);
      for (let frame = 0; frame < 10; frame++) engine.update(ctx, 1 / 60);
    };
    answer(wrong);
    expect([said, variable(name), ctx.npcs.size]).toEqual([["generic_wrong"], undefined, 1]);
    answer(right);
    expect([said, ctx.npcs.size]).toEqual([["generic_wrong", "generic_right"], 0]);
    expect(variable(`datascreen${n}`)).toBe("yes");
    expect(launch).not.toHaveBeenCalled();
  });
});

describe("Weaver and Arachne leave when Arachne is beaten and the landrace is gone", () => {
  const THIEVES = ["spyder_scoop_weaver", "spyder_scoop_arachne"];

  it.each([
    ["the landrace first", ["Talk Landrace", "Talk Arachne"]],
    ["Arachne first", ["Talk Arachne", "Talk Landrace"]],
  ])("%s", (_, order) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const names = ["Talk Landrace", "Talk Arachne", "Escape"];
    const engine = new EventEngine(
      readEvents("spyder_scoop4").filter(({ name }) => names.includes(name)),
    );
    const ctx = makeContext("spyder_scoop_landrace", 10, 8);
    const person = ctx.npcs.get("spyder_scoop_landrace")!;
    for (const slug of THIEVES) ctx.npcs.set(slug, { ...person, slug, tileX: 11, tileY: 4 });

    const isThere: boolean[] = [];
    for (const name of order) {
      const slug = name === "Talk Arachne" ? "spyder_scoop_arachne" : "spyder_scoop_landrace";
      const { tileX, tileY } = ctx.npcs.get(slug)!;
      Object.assign(ctx.player, { tileX: tileX - 1, tileY });
      engine.update({ ...ctx, interactPressed: true }, 1 / 60);
      for (let frame = 0; frame < 3; frame++) engine.update(ctx, 1 / 60);
      end!();
      for (let frame = 0; frame < 30; frame++) engine.update(ctx, 1 / 60);
      isThere.push(THIEVES.some((thief) => ctx.npcs.has(thief)));
    }
    expect(isThere).toEqual([true, false]);
    expect(said[said.length - 1]).toBe("spyder_scoop_landrace3");
    expect(ctx.controls.locked).toBe(false);
  });
});

describe("the dice", () => {
  const roll = (action: string, random: number) => {
    vi.spyOn(Math, "random").mockReturnValue(random);
    session.player.gameVariables.remove("die");
    const yaml = `events: { A: { type: init, conditions: [not variable_set die], actions: ["${action}"] } }`;
    new EventEngine(loadEventsFromYaml(yaml)).update(makeContext("nobody", 9, 9), 1 / 60);
    return variable("die");
  };

  it.each([
    ["random_integer die,1,10", ["1", "6", "10"]],
    ["random_integer die,3,3", ["3", "3", "3"]],
    ["random_integer die,-1,1", ["-1", "0", "1"]],
    ["random_integer die,5,1", [undefined, undefined, undefined]],
    ["set_random_variable die,a:b:c:d", ["a", "c", "d"]],
    ["set_random_variable die,a:a:b", ["a", "a", "b"]],
    ["set_random_variable die,a=1:b=3", ["a", "b", "b"]],
    ["set_random_variable die,a=x:b", ["a", "b", "b"]],
  ])("%s", (action, expected) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect([0, 0.5, 0.999].map((random) => roll(action, random))).toEqual(expected);
  });
});

describe("the gardener", () => {
  const PRESENTS = ["cureall", "restoration", "potion", "tea"];
  const DAY = 15;
  const at = (day: number, hour: number) => setClock(new Date(2024, 3, day, hour));
  const items = () => PRESENTS.reduce((n, p) => n + (session.player.inventory.get(p) ?? 0), 0);

  /** Come into the town, stand there, talk to her, and go. Gives what she put in the bag. */
  function visit(): number {
    const before = items();
    const names = ["Talk Eliane 1", "Talk Eliane 2", ...PRESENTS.map((p) => `Get ${p}`)];
    const engine = new EventEngine(
      readEvents("spyder_candy_town").filter(({ name }) => names.includes(name)),
    );
    const ctx = makeContext("spyder_candy_eliane", 5, 1);
    for (let frame = 0; frame < 5; frame++) engine.update(ctx, 1 / 60);
    engine.update({ ...ctx, interactPressed: true }, 1 / 60);
    for (let frame = 0; frame < 5; frame++) engine.update(ctx, 1 / 60);
    return items() - before;
  }

  it("gives one present a day, from midnight on", () => {
    at(DAY, 12);
    expect(visit()).toBe(1);
    expect(said.slice(0, 2)).toEqual(["spyder_candy_eliane1", "spyder_candy_eliane3"]);
    expect(PRESENTS).toContain(said[2]);
    expect(Number(variable("luckgiveegg"))).toBeGreaterThanOrEqual(1);

    said = [];
    at(DAY, 23);
    expect(visit()).toBe(0);
    expect(said).toEqual(["spyder_candy_eliane2"]);
    at(DAY + 1, 0);
    expect(visit()).toBe(1);
    at(DAY + 9, 12);
    expect(visit()).toBe(1);
    expect(visit()).toBe(0);
  });

  it("gives nothing twice for a day when the clock goes back and forward", () => {
    at(DAY, 12);
    expect(visit()).toBe(1);
    at(DAY - 3, 12);
    expect(visit()).toBe(0);
    at(DAY, 12);
    expect(visit()).toBe(0);
    at(DAY + 1, 0);
    expect(visit()).toBe(1);
  });

  it("does not wait for years after a clock that was wrong", () => {
    setClock(new Date(2030, 0, 1, 12));
    expect(visit()).toBe(1);
    at(DAY, 12);
    expect(visit()).toBe(0);
    expect(visit()).toBe(0);
    at(DAY + 1, 0);
    expect(visit()).toBe(1);
  });
});

describe("Ray in the Dragon's Cave", () => {
  const RAY = "spyder_dragonscave_ray";
  const BENDEN = "spyder_dragonscave_benden";

  /** Texts stay open for some frames. Notes for each if Ray is still there. */
  function slowTexts(ctx: EventContext): string[] {
    const log: string[] = [];
    for (const type of ["translated_dialog", "char_talk"]) {
      registerAction(type, (args) => {
        const open = { type, frames: 5, done: false };
        const start = () => {
          log.push(`${args.join(" ")}${ctx.npcs.has(RAY) ? "" : ", Ray is gone"}`);
        };
        const update = () => {
          open.done = --open.frames === 0;
        };
        return Object.assign(open, { start, update, cleanup: () => {} });
      });
    }
    return log;
  }

  it("speaks after Benden, and frees the way after the last words", () => {
    const ctx = makeContext(RAY, 18, 9);
    Object.assign(ctx.player, { tileX: 5, tileY: 15 });
    const texts = slowTexts(ctx);
    const names = ["Talk Benden (2)", "Benden Defeated", "Talk Ray"];
    const engine = new EventEngine(
      readEvents("spyder_dragonscave").filter(({ name }) => names.includes(name)),
    );
    const run = () => {
      for (let frame = 0; frame < 60; frame++) engine.update(ctx, 1 / 60);
    };
    const win = (opponent: string) => {
      const result = { opponent, outcome: "won", location: "", turns: 1, timestamp: 0 } as const;
      session.battleResults.push(result);
      end!();
    };
    run();
    win(BENDEN);
    run();
    // Nobody walks here.
    Object.assign(ctx.player, { tileX: 17, tileY: 11 });
    run();
    win(RAY);
    run();
    expect(texts).toEqual([
      `${BENDEN} pre_battle`,
      `${BENDEN} post_battle_lose`,
      "spyder_dragonscave_mallory3",
      "spyder_dragonscave_benden4",
      `${RAY} pre_battle`,
      `${RAY} post_battle_lose`,
    ]);
    expect(ctx.npcs.has(RAY)).toBe(false);
    expect(ctx.controls.locked).toBe(false);
    expect(launch).toHaveBeenCalledTimes(2);
  });
});
