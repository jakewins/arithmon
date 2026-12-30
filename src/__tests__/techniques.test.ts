import { afterEach, describe, expect, it, vi } from "vitest";
import { executeTechnique } from "../game/combat/techniqueExecutor";
import { MAX_DARK_POWER } from "../game/combat/machine";
import { savedTechniques, TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS } from "../game/model/traits";

afterEach(() => vi.restoreAllMocks());

describe("Dark Power for a technique", () => {
  it.each([
    ["gnaw", 1, 1, 1],
    ["ram", 1.5, 1, 2],
    ["assault", 1.7, 2, 3],
    ["mudslide", 2.25, 2, 4],
    ["frostbite", 3, 3, 5],
    ["energyBeam", 3, 4, 5], // No more than 5.
    ["fume", 0, 1, 1],
    ["boulder", 0, 2, 2],
  ])("%s: power %d and recharge %i cost %i", (slug, power, recharge, cost) => {
    expect(TECHNIQUES[slug]).toMatchObject({ power, recharge, dpCost: cost });
  });

  it("is at least 1, and full Dark Power pays for each technique", () => {
    const costs = Object.values(TECHNIQUES).map((t) => t.dpCost);
    expect(Math.min(...costs)).toBe(1);
    expect(Math.max(...costs)).toBe(MAX_DARK_POWER);
  });
});

/** Rolls the numbers of `dice`, and says what happened to a wounded user and to the foe. */
function use(slug: string, dice: number[], lost = 60, sunHour: number | null = null) {
  const user = Monster.spawn("rockitten", 10, PLAIN_TRAITS);
  const foe = Monster.spawn("rockitten", 10, PLAIN_TRAITS);
  user.currentHp -= lost;
  const random = vi.spyOn(Math, "random").mockReturnValue(dice[dice.length - 1]);
  for (const number of dice) random.mockReturnValueOnce(number);
  const { texts } = executeTechnique({ user, foe, technique: TECHNIQUES[slug], sunHour });
  return {
    texts,
    damage: foe.maxHp - foe.currentHp,
    healed: user.currentHp - (user.maxHp - lost),
    status: [user, foe].map((m) => m.status?.slug ?? ""),
    elements: foe.elements,
  };
}

// baseline/mechanic/damage-ranges B4 to B10. The first die is for the hit, the second for the status.
describe("what a technique does", () => {
  it("takes nothing on a miss, but splash takes half", () => {
    expect(use("ram", [0.86])).toMatchObject({
      texts: ["It missed..."],
      damage: 0,
    });
    const full = use("flow", [0.6]).damage;
    expect(full).toBeGreaterThan(1);
    const miss = use("flow", [0.61]);
    expect(miss.damage).toBe(Math.floor(full / 2));
    expect(miss.texts).not.toContain("It missed...");
  });

  it("gives a status by its potency", () => {
    expect(use("sting", [0.8, 0.4]).status).toEqual(["", "poison"]);
    const failed = use("sting", [0.8, 0.41]);
    expect(failed.status).toEqual(["", ""]);
    expect(failed.texts).toEqual(["The attack was resisted!"]);
    expect(use("sleepingPowder", [0, 0.81]).texts).toEqual(["It missed..."]);
    expect(use("sleepBomb", [0.75, 1]).status).toEqual(["noddingoff", "noddingoff"]);
  });

  it("heals by its healing power and the level, or by a share of full health", () => {
    expect(use("mending", [0])).toMatchObject({ texts: [], healed: 27 });
    const share = Math.floor(Monster.spawn("rockitten", 10, PLAIN_TRAITS).maxHp * 0.2);
    expect(use("blossom", [0])).toMatchObject({ healed: share });
    expect(use("mending", [0], 0)).toMatchObject({
      texts: ["But it's already at full health."],
      healed: 0,
    });
  });

  // baseline/battle/technique-special-effects B1 to B4. Upstream's numbers for level 10 and the same shape.
  it("heals by the sun: most at noon, and not at night or inside", () => {
    expect(use("solarSynthesis", [0], 100, 12).healed).toBe(67);
    expect(use("solarSynthesis", [0], 100, 8).healed).toBe(37);
    for (const hour of [20, null]) {
      expect(use("solarSynthesis", [0], 100, hour)).toMatchObject({
        healed: 0,
        texts: ["The lack of sunlight prevents the healing."],
      });
    }
  });

  it("changes the element of the foe, once", () => {
    expect(use("geyser", [0])).toMatchObject({
      texts: ["ROCKITTEN is WATER type!"],
      elements: ["water"],
    });
    expect(use("ants", [0]).texts).toEqual(["ROCKITTEN is already EARTH!"]);
  });

  // The first die is for the technique as a whole, then one for each hit.
  it.each([
    [[0], 3, "Hit 3 time(s)!"],
    [[0, 0, 0, 0.61], 2, "Hit 2 time(s)!"],
    [[0, 0.61], 0, "It missed..."],
  ])("hits several times, until one misses: %j", (dice, hits, text) => {
    const { damage, texts } = use("stabilo", dice);
    // 17 by the level, twice for wood on earth. The foe has no more than its full health.
    expect(damage).toBe(Math.min(hits * 34, Monster.spawn("rockitten", 10, PLAIN_TRAITS).maxHp));
    expect(texts[0]).toBe(text);
  });

  it("takes shares of health", () => {
    const { maxHp } = Monster.spawn("rockitten", 10, PLAIN_TRAITS);
    const half = Math.floor(maxHp / 2);
    expect(use("toothForTooth", [0], 0)).toMatchObject({ damage: half, healed: -half, texts: [] });
    expect(use("panjandrum", [0]).damage).toBe(Math.floor(maxHp / 4));
    expect(use("panjandrum", [0.76]).damage).toBe(0);
    // Undertaker takes what its user had, and the user faints.
    expect(use("undertaker", [0], 50)).toMatchObject({ damage: maxHp - 50, healed: 50 - maxHp });
  });

  it("gives a good status to the user of a technique that is aimed at it", () => {
    expect(use("revengeStance", [0]).status).toEqual(["revenge", ""]);
    expect(use("mysticBlending", [0]).status).toEqual(["focused", ""]);
  });

  it("gives a status to each side by itself", () => {
    expect(use("staticField", [0])).toMatchObject({
      texts: [],
      status: ["hardshell", "exhausted"],
    });
  });
});

it("leaves no technique without an effect", () => {
  const idle = Object.values(TECHNIQUES).filter((t) => t.effects.length === 0);
  expect(idle).toEqual([]);
});

describe("techniques that old saves name", () => {
  const OLD =
    "scratch bite tackle hornAttack bodySlam pounce glare growl harden rockThrow ember fireball waterGun " +
    "vineWhip leafStorm wingAttack poisonSting spikeLaunch psybeam lullaby";

  it("become one of upstream's", () => {
    for (const slug of OLD.split(" ")) {
      expect(TECHNIQUES[slug], slug).toBeUndefined();
      expect(savedTechniques([slug]), slug).toHaveLength(1);
    }
  });

  it("are not known twice, and unknown names go", () => {
    const slugs = savedTechniques(["bite", "scratch", "gnaw", "nothing", "ram"]).map((t) => t.slug);
    expect(slugs).toEqual(["gnaw", "ram"]);
  });
});
