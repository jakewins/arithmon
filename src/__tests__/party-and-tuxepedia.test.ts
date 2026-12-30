import { describe, expect, it } from "vitest";
import "../game/event/engine";
import { createAction, createCondition } from "../game/event/registry";
import type { EventContext, EventDef } from "../game/event/types";
import { MONSTERS } from "../game/data/monsters";
import { Monster } from "../game/model/Monster";
import { createMonsterRegistry, getStatus } from "../game/model/monsterRegistry";
import { canRelease, sortParty } from "../game/model/party";
import { countKnown, knownMonsters, PAGE_COUNT, pageRows } from "../game/model/tuxepedia";

function party(...members: [slug: string, level: number, hpShare: number][]): Monster[] {
  return members.map(([slug, level, share]) => {
    const monster = Monster.spawn(slug, level);
    monster.currentHp = Math.floor(monster.maxHp * share);
    return monster;
  });
}

describe("the party", () => {
  it.each([
    ["level", ["nut", "rockitten", "budaye"]],
    ["hp", ["budaye", "rockitten", "nut"]],
    ["name", ["budaye", "nut", "rockitten"]],
    ["id", ["rockitten", "nut", "budaye"]],
  ] as const)("sorts by %s as upstream", (order, slugs) => {
    const monsters = party(["budaye", 12, 1], ["nut", 3, 0], ["rockitten", 5, 0.5]);
    sortParty(monsters, order);
    expect(monsters.map(({ slug }) => slug)).toEqual(slugs);
  });

  it("keeps the last monster that can fight", () => {
    const [healthy, fainted] = party(["budaye", 5, 1], ["nut", 5, 0]);
    expect(canRelease([healthy], healthy)).toBe(false);
    expect(canRelease([healthy, fainted], healthy)).toBe(false);
    expect(canRelease([healthy, fainted], fainted)).toBe(true);
    expect(canRelease(party(["budaye", 5, 1], ["nut", 5, 1]), healthy)).toBe(true);
  });

  it("shows the experience of this level only", () => {
    // baseline/ui/monster-info: a new Rockitten of level 5 has "0/" and "91".
    expect(Monster.spawn("rockitten", 5).levelXp).toEqual({ earned: 0, needed: 91 });
  });
});

describe("the tuxepedia", () => {
  it("tells seen from caught, and a caught monster stays caught", () => {
    const monsterRegistry = createMonsterRegistry();
    const ctx = { session: { monsterRegistry } } as unknown as EventContext;
    const set = (label: string) =>
      createAction("set_tuxepedia", ["player", "rockitten", label])!.start(ctx);
    const has = (label: string) =>
      createCondition("has_tuxepedia", ["player", "rockitten", label])!.test(ctx, {} as EventDef);

    expect([has("seen"), has("caught")]).toEqual([false, false]);
    set("seen");
    expect([has("seen"), has("caught")]).toEqual([true, false]);
    set("caught");
    set("seen");
    expect([has("seen"), has("caught")]).toEqual([false, true]);
    expect(getStatus(monsterRegistry, "rockitten")).toBe("caught");
    expect(countKnown(monsterRegistry)).toMatchObject({ seen: 0, caught: 1 });
    expect(knownMonsters(monsterRegistry)).toEqual([{ slug: "rockitten", isCaught: true }]);
    expect(pageRows(monsterRegistry, 0)[0]).toMatchObject({ number: 1, isCaught: true });
  });

  it("has the species that a monster evolved into as caught", () => {
    const monsterRegistry = createMonsterRegistry();
    const monsters = [Monster.spawn("rockitten", 99)];
    const ctx = { session: { monsterRegistry, player: { monsters } } } as unknown as EventContext;
    createAction("evolution", [])!.start(ctx);
    expect(monsters[0].slug).not.toBe("rockitten");
    expect(getStatus(monsterRegistry, monsters[0].slug)).toBe("caught");
  });

  it("has a row for each number and each monster once", () => {
    const registry = createMonsterRegistry();
    const all = Object.values(MONSTERS).filter(({ txmnId }) => txmnId > 0);
    for (const { slug } of all) (registry.seen as Set<string>).add(slug);
    const rows = Array.from({ length: PAGE_COUNT }, (_, page) => pageRows(registry, page)).flat();
    expect(rows.map(({ number }) => number)).toEqual(rows.map((_, i) => i + 1));
    expect(rows.filter(({ monster }) => monster)).toHaveLength(all.length);
  });
});
