import { ELEMENTS, type ElementSlug } from "../data/elements";
import { MONSTERS, type Stage } from "../data/monsters";
import { Monster } from "./Monster";
import { drawTraits, tastesFromParents } from "./traits";

// Upstream's tuxemon/entity/daycare.py; baseline/ui/daycare B12 to B17.

/** Upstream asks for 10,000 steps, and has two to a tile. */
export const TILES_FOR_NEWBORN = 5000;

const STAGE_RANKS: Record<Stage, number> = { basic: 1, standalone: 2, stage1: 3, stage2: 4 };
/**
 * Rude words and slurs, or what sounds like one, in the mixed names of all pairs, and of pairs of newborns: Bird9 and
 * Lapitch. `$` is the end of the name. No letter comes twice in a row in such a name.
 */
const RUDE_PARTS = [
  ...["[ck]ock", "[ck]och$", "coit", "coum", "crap", "dicr", "dik", "fo(ck|ch|k)", "shag"],
  ...["sh(a|i|ai|ei)t", "shart", "tit", "anus", "nudi[et]", "woank", "heroin$", "paed"],
  ...["jap", "nignon", "spi(c|k[ai])", "tard$", "wop", "yid"],
  ...["bitch", "dick", "lolit($|[^h])", "paki", "penis", "porn", "slut"],
];
const RUDE = new RegExp(RUDE_PARTS.join("|"), "i");

/** As long as a player can make one, so that every screen has room for it. */
const NAME_LIMIT = 15;

/** Any two kinds are a pair, if one is male and the other female. */
export function isPair(monsters: Monster[]): boolean {
  const genders = monsters.map(({ gender }) => gender);
  return monsters.length === 2 && genders.includes("male") && genders.includes("female");
}

/** The parents stay as they are. */
export function makeNewborn(pair: Monster[]): Monster {
  const mother = pair.find(({ gender }) => gender === "female")!;
  const father = pair.find(({ gender }) => gender === "male")!;
  const seed = strongerOf(mother, father);
  const other = seed === mother ? father : mother;

  const slug = pick(firstForms(seed.slug));
  const level = Math.floor((mother.level + father.level) / 2);
  const traits = tastesFromParents(drawTraits(slug), mother.traits, father.traits);
  const child = Monster.spawn(slug, level, traits);
  const name = mixNames(seed.name, other.name);
  // Else it keeps the name of its kind.
  if (!isRude(name)) child.name = name;
  child.acquire("bred");

  // One technique of the father takes the place of the first or second. Upstream can give the child one twice.
  const known = child.techniques.map((technique) => technique.slug);
  const learned = father.techniques.length > 0 ? pick(father.techniques) : undefined;
  const place = Math.floor(Math.random() * 2);
  if (learned && !known.includes(learned.slug) && place < known.length) {
    child.techniques[place] = learned;
  }
  return child;
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** The child is of this one's kind. The first number that differs decides. */
function strongerOf(mother: Monster, father: Monster): Monster {
  const [a, b] = [scores(mother, father), scores(father, mother)];
  const first = a.findIndex((score, i) => score !== b[i]);
  if (first < 0) return pick([mother, father]);
  return a[first] > b[first] ? mother : father;
}

function scores(monster: Monster, other: Monster): number[] {
  const { maxHp, melee, ranged, armor, dodge, speed } = monster;
  return [
    STAGE_RANKS[MONSTERS[monster.slug].stage],
    maxHp + melee + ranged + armor + dodge + speed,
    monster.currentHp / maxHp,
    factorAgainst(monster.elements, other.elements),
    -factorAgainst(monster.elements, other.elements.slice(0, 1)),
  ];
}

/** Without the limits that a battle has. */
function factorAgainst(own: ElementSlug[], others: ElementSlug[]): number {
  return own
    .flatMap((slug) => others.map((other) => ELEMENTS[slug].against[other]))
    .reduce((product, factor) => product * factor, 1);
}

/** The first forms that can become this kind, or the earliest that our game has. */
function firstForms(slug: string): string[] {
  const { evolvesFrom } = MONSTERS[slug];
  return evolvesFrom.length > 0 ? evolvesFrom.flatMap(firstForms) : [slug];
}

export function isRude(name: string): boolean {
  return RUDE.test(name);
}

/** The first part of one name and the last part of the other, cut at the vowels nearest to the middle. */
export function mixNames(first: string, second: string): string {
  const [end, start] = [middleVowel(first), middleVowel(second)];
  const hasVowels = end >= 0 && start >= 0;
  const mixed = hasVowels
    ? first.slice(0, end + 1) + second.slice(start)
    : first.slice(0, Math.floor(first.length / 2)) + second.slice(Math.floor(second.length / 2));
  const letters = [...mixed].filter((letter, i, all) => letter !== all[i - 1]).join("");
  return (letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase()).slice(0, NAME_LIMIT);
}

/** As upstream, small letters only. -1 if there is none. */
function middleVowel(name: string): number {
  const middle = Math.floor(name.length / 2);
  let best = -1;
  for (let i = 0; i < name.length; i++) {
    if (!"aeiouy".includes(name[i])) continue;
    if (best < 0 || Math.abs(i - middle) < Math.abs(best - middle)) best = i;
  }
  return best;
}
