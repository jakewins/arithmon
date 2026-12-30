import { afterEach, describe, it, expect, vi } from "vitest";
import {
  actionSpeed,
  calculateDamage,
  experienceFor,
  prizeFor,
  rollAccuracy,
  rollFlee,
} from "../game/combat/formula";
import { Monster } from "../game/model/Monster";
import { PLAIN_TRAITS } from "../game/model/traits";
import { TECHNIQUES } from "../game/data/techniques";

describe("calculateDamage", () => {
  it("computes damage using the formula", () => {
    // rockitten (hunter): melee 8, ranged 4, armor 4, dodge 8 — scaled by lvl+7 = 12
    // ram is melee, power 1.5, normal element. normal vs earth = 1x.
    // floor((7 + 5) * (8*12) * 1.5 / (4*12)) = floor(12 * 96 * 1.5 / 48) = floor(36) = 36
    const attacker = Monster.spawn("rockitten", 5, PLAIN_TRAITS);
    const defender = Monster.spawn("rockitten", 5, PLAIN_TRAITS);
    const technique = TECHNIQUES["ram"];

    expect(calculateDamage(attacker, technique, defender, 1.5)).toEqual({
      damage: 36,
      effectiveness: 1,
    });
  });

  it("returns higher damage at higher levels", () => {
    const low = Monster.spawn("rockitten", 2);
    const high = Monster.spawn("rockitten", 10);
    const tech = TECHNIQUES["ram"];

    const lowDmg = calculateDamage(low, tech, low, 1.5).damage;
    const highDmg = calculateDamage(high, tech, high, 1.5).damage;
    expect(highDmg).toBeGreaterThan(lowDmg);
  });

  it("applies element effectiveness multipliers", () => {
    const ignibus = Monster.spawn("ignibus", 5, PLAIN_TRAITS);
    const budaye = Monster.spawn("budaye", 5, PLAIN_TRAITS); // wood
    const grintot = Monster.spawn("grintot", 5, PLAIN_TRAITS); // earth
    const ember = TECHNIQUES["ember"]; // fire, ranged

    const vsWood = calculateDamage(ignibus, ember, budaye, 1.4);
    const vsEarth = calculateDamage(ignibus, ember, grintot, 1.4);

    expect(vsWood.effectiveness).toBe(2);
    expect(vsEarth.effectiveness).toBe(0.5);
    // 2x vs 0.5x = ~4x ratio (within flooring noise)
    expect(vsWood.damage).toBeGreaterThan(vsEarth.damage * 3);
  });

  it("melee techniques use attacker.melee vs defender.armor", () => {
    const att = Monster.spawn("rockitten", 5, PLAIN_TRAITS); // hunter: melee 96, ranged 48
    const def = Monster.spawn("grintot", 5, PLAIN_TRAITS); // brute: armor 84, dodge 60
    const ram = TECHNIQUES["ram"]; // melee, power 1.5, normal element vs earth = 1x

    // floor((7+5) * 96 * 1.5 / 84) = floor(20.57) = 20
    expect(calculateDamage(att, ram, def, 1.5).damage).toBe(20);
  });

  it("ranged techniques use attacker.ranged vs defender.dodge", () => {
    const att = Monster.spawn("ignibus", 5, PLAIN_TRAITS); // polliwog: melee 48, ranged 96
    const def = Monster.spawn("grintot", 5, PLAIN_TRAITS); // brute: armor 84, dodge 60
    const psybeam = TECHNIQUES["psybeam"]; // ranged, power 1.8, cosmic vs earth = 1x

    // floor((7+5) * 96 * 1.8 / 60) = floor(34.56) = 34
    expect(calculateDamage(att, psybeam, def, 1.8).damage).toBe(34);
  });
});

/** Numbers that upstream's running game gave: baseline/battle/battle-flow B4. */
describe("worked examples from the baselines", () => {
  it.each([
    ["ram", "cataspike", 144, 13],
    ["ram", "rockitten", 91, 41],
    ["mudslide", "grintot", 128, 43],
    ["mudslide", "cataspike", 141, 39],
    ["assault", "rockitten", 75, 56],
  ])("%s on %s with armour %i takes %i", (technique, target, armor, lost) => {
    const attacker = Monster.spawn("rockitten", 10);
    attacker.melee = 147;
    const defender = Monster.spawn(target, 10);
    defender.armor = armor;
    const tech = TECHNIQUES[technique];
    const power = tech.effects.flatMap((e) => (e.kind === "damage" ? [e.power] : []))[0];
    expect(calculateDamage(attacker, tech, defender, power).damage).toBe(lost);
  });

  // baseline/mechanic/experience, battle/wild-route1 and battle/first_fight_billie.
  it.each([
    ["a wild Cataspike on Route 1", 3, 3, 0, 1, 27, 0],
    ["a wild Pairagrin on Route 1", 4, 3, 0, 1, 48, 0],
    ["Billie's first monster", 5, 5, 10, 1, 125, 50],
    ["Graf's Cardiling", 7, 5, 10, 1, 245, 70],
    ["Graf's Cardiling, hurt by two", 7, 5, 10, 2, 122, 70],
    ["a level 20 Rockat with factor 3", 20, 3, 0, 1, 1200, 0],
  ])("%s", (_name, level, exp, money, attackers, xp, prize) => {
    const loser = Monster.spawn("cardiling", level);
    loser.expModifier = exp;
    loser.moneyModifier = money;
    expect(experienceFor(loser, Monster.spawn("rockitten", 5), attackers)).toBe(xp);
    expect(prizeFor(loser)).toBe(prize);
  });

  it("a fast technique makes a monster act later", () => {
    const monster = Monster.spawn("rockitten", 10);
    monster.speed = 100;
    monster.dodge = 100;
    // assault is fast, ram normal and mudslide extremely slow.
    expect(["assault", "ram", "mudslide"].map((t) => actionSpeed(monster, TECHNIQUES[t]))).toEqual([
      126, 101, 26,
    ]);
  });
});

describe("rollAccuracy", () => {
  it("returns true when random is below accuracy", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(rollAccuracy(0.85)).toBe(true);
    vi.restoreAllMocks();
  });

  it("returns false when random is above accuracy", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9);
    expect(rollAccuracy(0.85)).toBe(false);
    vi.restoreAllMocks();
  });
});

describe("rollFlee", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [0, 5, 5, 0.4],
    [1, 5, 5, 0.55],
    [0, 5, 7, 0.1],
    [2, 5, 8, 0.25],
  ])("after %i failures, level %i against %i: %d", (attempts, level, foe, chance) => {
    const random = vi.spyOn(Math, "random");
    random.mockReturnValue(chance - 0.01);
    expect(rollFlee(attempts, level, foe)).toBe(true);
    random.mockReturnValue(chance + 0.01);
    expect(rollFlee(attempts, level, foe)).toBe(false);
  });
});
