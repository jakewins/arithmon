import { afterEach, describe, expect, it, vi } from "vitest";
import { executeTechnique } from "../game/combat/techniqueExecutor";
import { MAX_DARK_POWER } from "../game/combat/machine";
import { savedTechniques, TECHNIQUES } from "../game/data/techniques";
import { Monster } from "../game/model/Monster";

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
function use(slug: string, dice: number[], lost = 60) {
  const user = Monster.spawn("rockitten", 10);
  const foe = Monster.spawn("rockitten", 10);
  user.currentHp -= lost;
  const random = vi.spyOn(Math, "random").mockReturnValue(dice[dice.length - 1]);
  for (const number of dice) random.mockReturnValueOnce(number);
  const events = executeTechnique(user, foe, TECHNIQUES[slug]);
  for (const event of events) event.apply?.();
  return {
    texts: events.map((e) => e.message),
    damage: foe.maxHp - foe.currentHp,
    healed: user.currentHp - (user.maxHp - lost),
    status: [user, foe].map((m) => m.status.map((s) => s.slug).join()),
  };
}

// baseline/mechanic/damage-ranges B4 to B10. The first die is for the hit, the second for the status.
describe("what a technique does", () => {
  it("takes nothing on a miss, but splash takes half", () => {
    expect(use("ram", [0.86])).toMatchObject({
      texts: ["Rockitten used Ram!\nIt missed..."],
      damage: 0,
    });
    const full = use("flow", [0.6]).damage;
    expect(full).toBeGreaterThan(1);
    const miss = use("flow", [0.61]);
    expect(miss.damage).toBe(Math.floor(full / 2));
    expect(miss.texts[0]).not.toContain("missed");
  });

  it("gives a status by its potency", () => {
    expect(use("sting", [0.8, 0.4]).status).toEqual(["", "poisoned"]);
    const failed = use("sting", [0.8, 0.41]);
    expect(failed.status).toEqual(["", ""]);
    expect(failed.texts).toHaveLength(1);
    expect(failed.texts[0]).not.toContain("missed");
    expect(use("sleepingPowder", [0, 0.81]).texts).toEqual([
      "Rockitten used Sleeping Powder!\nIt missed...",
    ]);
    expect(use("sleepBomb", [0.75, 1]).status).toEqual(["sleep", "sleep"]);
  });

  it("heals by its healing power and the level, or by a share of full health", () => {
    expect(use("mending", [0])).toMatchObject({ texts: ["Rockitten used Mending!"], healed: 27 });
    const share = Math.floor(Monster.spawn("rockitten", 10).maxHp * 0.2);
    expect(use("blossom", [0])).toMatchObject({ healed: share });
    expect(use("mending", [0], 0)).toMatchObject({
      texts: ["Rockitten used Mending!\nBut it's already at full health."],
      healed: 0,
    });
  });

  it("does nothing and claims nothing for an effect that we lack", () => {
    expect(use("boulder", [0])).toEqual({
      texts: ["Rockitten used Boulder!"],
      damage: 0,
      healed: 0,
      status: ["", ""],
    });
  });
});

describe("what we lack until STORY-0268 to STORY-0270", () => {
  const all = Object.values(TECHNIQUES);

  it("is this list of effects and conditions", () => {
    const names = all.flatMap((t) =>
      t.unbuilt.map((text) => text.replace(/^give (\w+).*/, "give $1")),
    );
    const kinds = names.map((name) => (/^(give|is|not) /.test(name) ? name : name.split(" ")[0]));
    expect([...new Set(kinds)].sort()).toMatchInlineSnapshot(`
      [
        "appear",
        "cooldown_modifier",
        "disappear",
        "foresight",
        "give blinded",
        "give chargedup",
        "give charging",
        "give charmed",
        "give confused",
        "give diehard",
        "give elementalshield",
        "give enraged",
        "give exhausted",
        "give feedback",
        "give festering",
        "give flinching",
        "give focused",
        "give grabbed",
        "give hardshell",
        "give harpooned",
        "give lifeleech",
        "give lockdown",
        "give prickly",
        "give recover",
        "give retaliate",
        "give revenge",
        "give slow",
        "give sniping",
        "give softened",
        "give stuck",
        "give wild",
        "is status noddingoff",
        "money",
        "multiattack",
        "not status grabbed",
        "not status stuck",
        "photogenesis",
        "prop_damage",
        "remove",
        "reverse",
        "sacrifice",
        "scope",
        "switch",
        "transfer",
      ]
    `);
  });

  it("leaves these techniques with power but no damage", () => {
    const idle = all.filter(
      (t) => t.power > 0 && !t.effects.some((e) => e.kind === "damage" || e.kind === "splash"),
    );
    expect(idle.map((t) => t.slug)).toMatchInlineSnapshot(`
      [
        "airChain",
        "altitude",
        "burrowBlast",
        "combatClone",
        "depthCharge",
        "electricMultibite",
        "goldDigger",
        "leafBarrage",
        "oven",
        "riftDash",
        "rockyBarrage",
        "stabilo",
        "undertaker",
        "websWind",
      ]
    `);
  });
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
