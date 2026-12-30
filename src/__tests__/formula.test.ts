import { afterEach, describe, it, expect, vi } from "vitest";
import {
  actionSpeed,
  calculateDamage,
  experienceFor,
  prizeFor,
  rollAccuracy,
  rollFlee,
} from "../game/combat/formula";
import { effectivenessMultiplier } from "../game/combat/elements";
import type { ElementSlug } from "../game/data/elements";
import { Monster } from "../game/model/Monster";
import { TECHNIQUES } from "../game/data/techniques";

/** Numbers that upstream's running game gave: baseline/mechanic/damage-ranges B1 to B3. */
describe("the stats of each range", () => {
  it.each([
    ["ram", "melee", 1, 56],
    ["gnaw", "touch", 1, 20],
    ["whirlwind", "ranged", 2, 33],
    ["muddle", "reach", 1, 23],
    ["perfectCut", "reliable", 2, 68],
    ["boulder", "special", 1, 0],
  ])("%s (%s, times %d) takes %i", (slug, range, effectiveness, damage) => {
    const numbers = { melee: 110, ranged: 70, armor: 50, dodge: 90 };
    const attacker = Object.assign(Monster.spawn("rockitten", 10), numbers);
    const defender = Object.assign(Monster.spawn("rockitten", 7), numbers);
    expect(TECHNIQUES[slug].range).toBe(range);
    expect(calculateDamage(attacker, TECHNIQUES[slug], defender)).toEqual({
      damage,
      effectiveness,
    });
  });

  it("multiplies the types of a technique with two", () => {
    // Laser Beam is lightning and heroic, and Budaye is wood.
    const [lightning, heroic] = TECHNIQUES.laserBeam.types;
    const against = (type: ElementSlug) => effectivenessMultiplier([type], ["wood"]);
    const budaye = Monster.spawn("budaye", 5);
    expect(calculateDamage(budaye, TECHNIQUES.laserBeam, budaye).effectiveness).toBe(
      Math.min(4, Math.max(0.25, against(lightning) * against(heroic))),
    );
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
    expect(calculateDamage(attacker, TECHNIQUES[technique], defender).damage).toBe(lost);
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
