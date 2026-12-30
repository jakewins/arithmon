/**
 * Short stories about adding and taking away. One for each situation and unknown in Table 1 of
 * the standards' glossary, except "both addends unknown", which has many answers.
 */
import { differenceMistakes, shuffle, sumMistakes } from "./radio-helpers";

export const SITUATIONS = [
  "add_to_result",
  "add_to_change",
  "add_to_start",
  "take_from_result",
  "take_from_change",
  "take_from_start",
  "put_together_total",
  "put_together_part",
  "compare_difference",
  "compare_bigger",
  "compare_smaller",
] as const;

/** The second, harder wording of Table 1: "fewer" leads to the bigger number, "more" to the smaller. */
export const HARD_COMPARISONS = ["compare_bigger_fewer", "compare_smaller_more"] as const;

export type Situation = (typeof SITUATIONS)[number] | (typeof HARD_COMPARISONS)[number];

/** Stories with three numbers to add. */
export const THREE_NUMBER_SITUATIONS = ["three_groups", "three_children", "add_to_twice"] as const;

export type ThreeNumberSituation = (typeof THREE_NUMBER_SITUATIONS)[number];

/** Stories in two steps. In the last two, the second child has more or fewer than the first. */
export const TWO_STEP_SITUATIONS = [
  "two_add_take",
  "two_take_add",
  "two_groups_take",
  "two_more_total",
  "two_fewer_total",
] as const;

export type TwoStepSituation = (typeof TWO_STEP_SITUATIONS)[number];

/** Something to work out: `a + b` or `a - b`. */
export interface Step {
  /** What to do, in words. */
  lead: string;
  a: number;
  b: number;
  isPlus: boolean;
}

export interface WordProblem {
  text: string;
  answer: number;
  hints: string[];
  /** Leads to the equation, in words. */
  lead: string;
  /** With "?" for the answer. */
  equation: string;
  /** Likely wrong answers. Some can be out of the range of the skill. */
  mistakes: number[];
}

interface Verb {
  past: string;
  base: string;
}

/** Something to count. With a place it stands there, without one a child has it. */
interface Thing {
  one: string;
  many: string;
  /** Words that split a group in two, such as colors. */
  kinds: string[];
  gains: Verb[];
  losses: Verb[];
  place?: string;
}

/** Who and what a story is about. */
export interface Cast {
  thing: Thing;
  gain: Verb;
  loss: Verb;
  /** The second child is only in stories that compare. */
  names: [string, string];
  /** In a story that asks for the difference, the child with less can come first. */
  isFewerFirst?: boolean;
}

const NAMES = ["Sam", "Ana", "Ben", "Mia", "Leo", "Zoe", "Max", "Ivy"];
const MORE_NAMES = [...NAMES, "Kim", "Tom", "Eva", "Kai", "Joy", "Raj", "Lily", "Omar"];

const FOUND = { past: "found", base: "find" };
const GOT = { past: "got", base: "get" };
const PICKED = { past: "picked", base: "pick" };
const BAKED = { past: "baked", base: "bake" };
const LOST = { past: "lost", base: "lose" };
const GAVE_AWAY = { past: "gave away", base: "give away" };
const USED = { past: "used", base: "use" };
const CAME = { past: "came", base: "come" };
const FLEW_AWAY = { past: "flew away", base: "fly away" };
const SWAM_AWAY = { past: "swam away", base: "swim away" };
const RAN_AWAY = { past: "ran away", base: "run away" };
const HOPPED_AWAY = { past: "hopped away", base: "hop away" };

const GOT_ON = { past: "got on", base: "get on" };
const GOT_OFF = { past: "got off", base: "get off" };
const WENT_HOME = { past: "went home", base: "go home" };

const COLORS = ["red", "blue", "green", "yellow"];
const SIZES = ["big", "small"];

function thing(one: string, kinds: string[], gains: Verb[], losses: Verb[]): Thing {
  return { one, many: `${one}s`, kinds, gains, losses };
}

const THINGS: Thing[] = [
  thing("shell", SIZES, [FOUND], [LOST, GAVE_AWAY]),
  thing("gem", COLORS, [FOUND], [LOST, GAVE_AWAY]),
  thing("marble", COLORS, [FOUND, GOT], [LOST, GAVE_AWAY]),
  thing("sticker", COLORS, [GOT], [USED, GAVE_AWAY]),
  thing("card", COLORS, [GOT], [LOST, GAVE_AWAY]),
  thing("balloon", COLORS, [GOT], [LOST, GAVE_AWAY]),
  thing("flower", COLORS, [PICKED], [GAVE_AWAY]),
  thing("apple", ["red", "green"], [PICKED], [GAVE_AWAY]),
  thing("cookie", SIZES, [BAKED], [GAVE_AWAY]),
  { ...thing("bird", COLORS, [CAME], [FLEW_AWAY]), place: "in a tree" },
  { ...thing("duck", ["white", "brown"], [CAME], [SWAM_AWAY, FLEW_AWAY]), place: "on a lake" },
  { ...thing("frog", ["green", "brown"], [CAME], [HOPPED_AWAY]), place: "by a lake" },
  { ...thing("fish", COLORS, [CAME], [SWAM_AWAY]), many: "fish", place: "in a lake" },
  { ...thing("sheep", ["white", "black"], [CAME], [RAN_AWAY]), many: "sheep", place: "on a hill" },
];

/** Things that make sense in numbers up to 100. */
const MANY_THINGS: Thing[] = [
  thing("shell", SIZES, [FOUND], [LOST, GAVE_AWAY]),
  thing("gem", COLORS, [FOUND], [LOST, GAVE_AWAY]),
  thing("marble", COLORS, [FOUND, GOT], [LOST, GAVE_AWAY]),
  thing("sticker", COLORS, [GOT], [USED, GAVE_AWAY]),
  thing("card", COLORS, [GOT], [LOST, GAVE_AWAY]),
  thing("bead", COLORS, [FOUND, GOT], [USED, LOST]),
  thing("block", COLORS, [GOT], [LOST, GAVE_AWAY]),
  thing("coin", ["old", "new"], [FOUND], [LOST, GAVE_AWAY]),
  thing("stamp", ["old", "new"], [GOT], [USED, GAVE_AWAY]),
  thing("button", COLORS, [FOUND], [USED, LOST]),
  { ...thing("bird", ["white", "black"], [CAME], [FLEW_AWAY]), place: "on a beach" },
  { ...thing("ant", ["red", "black"], [CAME], [RAN_AWAY]), place: "on a log" },
  { ...thing("bee", SIZES, [CAME], [FLEW_AWAY]), place: "in a garden" },
  { ...thing("fish", COLORS, [CAME], [SWAM_AWAY]), many: "fish", place: "in a lake" },
  { ...thing("sheep", ["white", "black"], [CAME], [RAN_AWAY]), many: "sheep", place: "on a hill" },
  { ...thing("kid", [], [CAME], [WENT_HOME]), place: "in a park" },
  { ...thing("person", [], [GOT_ON], [GOT_OFF]), many: "people", place: "on a train" },
];

function pick<T>(from: readonly T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

/** Every thing with each of its verbs. */
export function allCasts(names: [string, string], things = THINGS): Cast[] {
  return things.flatMap((thing) =>
    thing.gains.flatMap((gain) => thing.losses.map((loss) => ({ thing, gain, loss, names }))),
  );
}

export function allCastsOfMany(names: [string, string]): Cast[] {
  return allCasts(names, MANY_THINGS);
}

/** Stories to compare are about two children, never about things in a place. */
export function isAboutTwo(situation: Situation | TwoStepSituation): boolean {
  return /^compare|_total$/.test(situation) && situation !== "put_together_total";
}

/** Who and what a story with numbers up to 100 is about. */
export function pickCastOfMany(situation: Situation | TwoStepSituation): Cast {
  const name = pick(MORE_NAMES);
  const other = pick(MORE_NAMES.filter((n) => n !== name));
  const isAboutChildren = isAboutTwo(situation) || Math.random() < 0.6;
  const casts = allCastsOfMany([name, other]).filter(
    ({ thing }) =>
      !thing.place === isAboutChildren &&
      (thing.kinds.length > 0 || !/^put_together|groups/.test(situation)),
  );
  const chosen = pick(casts.map((cast) => cast.thing));
  return {
    ...pick(casts.filter((cast) => cast.thing === chosen)),
    isFewerFirst: Math.random() < 0.5,
  };
}

function pickCast(isAboutChildren: boolean, minKinds = 2): Cast {
  const name = pick(NAMES);
  const names: [string, string] = [name, pick(NAMES.filter((other) => other !== name))];
  return pick(
    allCasts(names).filter(
      ({ thing }) => !thing.place === isAboutChildren && thing.kinds.length >= minKinds,
    ),
  );
}

/** "1 shell", "3 shells" or "1 more shell". */
function count(n: number, { one, many }: Thing, before = ""): string {
  return `${n} ${before}${before && " "}${n === 1 ? one : many}`;
}

/** The sentences of a story in which a group grows or gets smaller. */
function sentences({ thing, gain, loss, names: [name] }: Cast) {
  const { many, place } = thing;
  if (place) {
    return {
      some: `There were some ${many} ${place}.`,
      start: (n: number) => `There ${n === 1 ? "was" : "were"} ${count(n, thing)} ${place}.`,
      gain: (n: number | "Some") => `${n} more ${gain.past}.`,
      loss: (n: number | "Some") => `${n} of them ${loss.past}.`,
      end: (n: number) => `Now there ${n === 1 ? "is" : "are"} ${n}.`,
      askStart: `How many ${many} were there at first?`,
      askGain: `How many more ${many} ${gain.past}?`,
      askLoss: `How many ${many} ${loss.past}?`,
      askEnd: `How many ${many} are there now?`,
    };
  }
  return {
    some: `${name} had some ${many}.`,
    start: (n: number) => `${name} had ${count(n, thing)}.`,
    gain: (n: number | "Some") => `${name} ${gain.past} ${n} more.`.replace("Some", "some"),
    loss: (n: number | "Some") => `${name} ${loss.past} ${n} of them.`.replace("Some", "some"),
    end: (n: number) => `Now ${name} has ${n}.`,
    askStart: `How many ${many} did ${name} have at first?`,
    askGain: `How many more ${many} did ${name} ${gain.base}?`,
    askLoss: `How many ${many} did ${name} ${loss.base}?`,
    askEnd: `How many ${many} does ${name} have now?`,
  };
}

function putTogetherText(isTotal: boolean, a: number, b: number, { thing, names }: Cast): string {
  const { many, place, kinds } = thing;
  const kind = pick(kinds);
  const otherKind = pick(kinds.filter((other) => other !== kind));
  const first = isTotal ? a : a + b;
  const has = place ? `There ${first === 1 ? "is" : "are"}` : `${names[0]} has`;
  const where = place ? ` ${place}` : "";
  if (isTotal) {
    const groups = `${count(a, thing, kind)} and ${count(b, thing, otherKind)}`;
    const ask = place ? "are there" : `does ${names[0]} have`;
    return `${has} ${groups}${where}. How many ${many} ${ask} in all?`;
  }
  const known = `${a} ${a === 1 ? "is" : "are"} ${kind}. The rest are ${otherKind}.`;
  return `${has} ${count(first, thing)}${where}. ${known} How many ${many} are ${otherKind}?`;
}

/** The first child has more. */
function compareText(situation: Situation, a: number, b: number, cast: Cast): string {
  const { thing, names, isFewerFirst } = cast;
  const [more, fewer] = names;
  const { many } = thing;
  switch (situation) {
    case "compare_bigger":
      return `${more} has ${count(b, thing, "more")} than ${fewer}. ${fewer} has ${count(a, thing)}. How many ${many} does ${more} have?`;
    case "compare_smaller":
      return `${fewer} has ${count(b, thing, "fewer")} than ${more}. ${more} has ${count(a + b, thing)}. How many ${many} does ${fewer} have?`;
    case "compare_bigger_fewer":
      return `${fewer} has ${count(b, thing, "fewer")} than ${more}. ${fewer} has ${count(a, thing)}. How many ${many} does ${more} have?`;
    case "compare_smaller_more":
      return `${more} has ${count(b, thing, "more")} than ${fewer}. ${more} has ${count(a + b, thing)}. How many ${many} does ${fewer} have?`;
    default: {
      const ask = pick([
        `How many more ${many} does ${more} have than ${fewer}?`,
        `How many fewer ${many} does ${fewer} have than ${more}?`,
      ]);
      const known = [`${more} has ${count(a + b, thing)}.`, `${fewer} has ${count(a, thing)}.`];
      return [...(isFewerFirst ? known.reverse() : known), ask].join(" ");
    }
  }
}

function makeText(situation: Situation, a: number, b: number, cast: Cast): string {
  const whole = a + b;
  const say = sentences(cast);
  switch (situation) {
    case "add_to_result":
      return `${say.start(a)} ${say.gain(b)} ${say.askEnd}`;
    case "add_to_change":
      return `${say.start(a)} ${say.gain("Some")} ${say.end(whole)} ${say.askGain}`;
    case "add_to_start":
      return `${say.some} ${say.gain(b)} ${say.end(whole)} ${say.askStart}`;
    case "take_from_result":
      return `${say.start(whole)} ${say.loss(b)} ${say.askEnd}`;
    case "take_from_change":
      return `${say.start(whole)} ${say.loss("Some")} ${say.end(a)} ${say.askLoss}`;
    case "take_from_start":
      return `${say.some} ${say.loss(b)} ${say.end(a)} ${say.askStart}`;
    case "put_together_total":
    case "put_together_part":
      return putTogetherText(situation === "put_together_total", a, b, cast);
    default:
      return compareText(situation, a, b, cast);
  }
}

/** The answer, the equation with "?" for the answer, and a hint that leads to the equation. */
function solve(
  situation: Situation,
  a: number,
  b: number,
  [more, fewer]: [string, string],
): [number, string, string] {
  const whole = a + b;
  switch (situation) {
    case "add_to_result":
      return [whole, `${a} + ${b} = ?`, `Start with ${a}. Then add ${b} more.`];
    case "add_to_change":
    case "put_together_part":
      return [b, `${a} + ? = ${whole}`, `${a} and some more makes ${whole}.`];
    case "add_to_start":
      return [a, `? + ${b} = ${whole}`, `Some and ${b} more makes ${whole}.`];
    case "take_from_result":
      return [a, `${whole} - ${b} = ?`, `Start with ${whole}. Then take away ${b}.`];
    case "take_from_change":
      return [b, `${whole} - ? = ${a}`, `${whole} take away some leaves ${a}.`];
    case "take_from_start":
      return [whole, `? - ${b} = ${a}`, `Some take away ${b} leaves ${a}.`];
    case "put_together_total":
      return [whole, `${a} + ${b} = ?`, `Put ${a} and ${b} together.`];
    case "compare_difference":
      return [b, `${a} + ? = ${whole}`, `How many more to get from ${a} to ${whole}?`];
    case "compare_bigger":
      return [whole, `${a} + ${b} = ?`, `Find ${b} more than ${a}.`];
    case "compare_smaller":
      return [a, `${whole} - ${b} = ?`, `Find ${b} fewer than ${whole}.`];
    case "compare_bigger_fewer":
      return [whole, `${a} + ${b} = ?`, `${more} has more.\nFind ${b} more than ${a}.`];
    case "compare_smaller_more":
      return [a, `${whole} - ${b} = ?`, `${fewer} has fewer.\nFind ${b} fewer than ${whole}.`];
  }
}

/**
 * A story in which `a` and `b` make the whole. `b` is what comes, goes or makes the difference.
 * Both are 1 or more. Pick 2 or more for a number that the story calls "some" or "the rest".
 */
export function makeWordProblem(
  situation: Situation,
  a: number,
  b: number,
  cast: Cast = pickCast(situation.startsWith("compare") || Math.random() < 0.7),
): WordProblem {
  const whole = a + b;
  const [answer, equation, lead] = solve(situation, a, b, cast.names);
  const known = answer === a ? b : a;
  return {
    text: makeText(situation, a, b, cast),
    answer,
    lead,
    equation,
    hints: [
      "What do you know?\nWhat do you need to find?",
      `${lead}\n$${equation}$`,
      `$${equation.replace("?", `${answer}`)}$.\nThe answer is $${answer}$.`,
    ],
    mistakes:
      answer === whole
        ? [...sumMistakes(a, b), a, b]
        : [...differenceMistakes(whole, known), known, whole],
  };
}

function makeThreeNumberText(
  situation: ThreeNumberSituation,
  [a, b, c]: number[],
  cast: Cast,
): string {
  const { thing, names } = cast;
  const { many, place, kinds } = thing;
  switch (situation) {
    case "three_groups": {
      const [first, second, third] = shuffle([...kinds]);
      const has = place ? "There are" : `${names[0]} has`;
      const where = place ? ` ${place}` : "";
      const ask = place ? "are there" : `does ${names[0]} have`;
      return `${has} ${a} ${first}, ${b} ${second} and ${count(c, thing, third)}${where}. How many ${many} ${ask} in all?`;
    }
    case "three_children": {
      const third = pick(NAMES.filter((name) => !names.includes(name)));
      const groups = [a, b, c].map((n, i) => `${[...names, third][i]} has ${count(n, thing)}.`);
      return `${groups.join(" ")} How many ${many} do they have in all?`;
    }
    case "add_to_twice": {
      const say = sentences(cast);
      return `${say.start(a)} ${say.gain(b)} Then ${say.gain(c)} ${say.askEnd}`;
    }
  }
}

/**
 * A story in which three numbers of 1 or more make the answer. For `three_groups` the first and
 * the last are 2 or more, because "1 red, 3 blue and 1 green shells" is not good English.
 */
export function makeThreeNumberProblem(
  situation: ThreeNumberSituation,
  numbers: [number, number, number],
  cast: Cast = pickCast(
    situation === "three_children" || Math.random() < 0.7,
    situation === "three_groups" ? 3 : 2,
  ),
): Omit<WordProblem, "lead" | "equation"> {
  const [a, b, c] = numbers;
  const answer = a + b + c;
  const orders = [
    [a, b, c],
    [b, c, a],
    [a, c, b],
  ];
  const ten = orders.find(([first, second]) => first + second === 10);
  const [first, second, last] = ten ?? orders[0];
  const sum = first + second;
  return {
    text: makeThreeNumberText(situation, numbers, cast),
    answer,
    hints: [
      "Add two numbers first.\nThen add the last one.",
      ten ? "Do any two make $10$?" : `What is $${first} + ${second}$?\nThen add $${last}$.`,
      `$${first} + ${second} = ${sum}$.\n$${sum} + ${last} = ${answer}$.\nThe answer is $${answer}$.`,
    ],
    mistakes: [...shuffle([a + b, b + c, a + c]), answer - 1, answer + 1],
  };
}

/** The value of a step. */
export function valueOfStep({ a, b, isPlus }: Step): number {
  return isPlus ? a + b : a - b;
}

/** What happens to `start`, or for the last two situations, how many the second child has. */
function stepsOf(situation: TwoStepSituation, numbers: number[], names: string[]): [Step, Step] {
  const [start, b, c] = numbers;
  switch (situation) {
    case "two_add_take":
    case "two_groups_take":
      return [
        {
          lead: situation === "two_add_take" ? `First add ${b}:` : "First put them together:",
          a: start,
          b,
          isPlus: true,
        },
        { lead: `Then take away ${c}:`, a: start + b, b: c, isPlus: false },
      ];
    case "two_take_add":
      return [
        { lead: `First take away ${b}:`, a: start, b, isPlus: false },
        { lead: `Then add ${c}:`, a: start - b, b: c, isPlus: true },
      ];
    default: {
      const isPlus = situation === "two_more_total";
      return [
        { lead: `First find what ${names[1]} has:`, a: start, b, isPlus },
        {
          lead: `Then add what ${names[0]} has:`,
          a: isPlus ? start + b : start - b,
          b: start,
          isPlus: true,
        },
      ];
    }
  }
}

function makeTwoStepText(situation: TwoStepSituation, [start, b, c]: number[], cast: Cast): string {
  const { thing, loss, names } = cast;
  const [name, other] = names;
  const { many, place, kinds } = thing;
  const say = sentences(cast);
  // Not "18 of them", which could be 18 of those that just came.
  const thenLoss = place ? `Then ${c} ${loss.past}.` : `Then ${name} ${loss.past} ${c}.`;
  switch (situation) {
    case "two_add_take":
      return `${say.start(start)} ${say.gain(b)} ${thenLoss} ${say.askEnd}`;
    case "two_take_add":
      return `${say.start(start)} ${say.loss(b)} Then ${say.gain(c)} ${say.askEnd}`;
    case "two_groups_take": {
      const [kind, otherKind] = shuffle([...kinds]);
      const had = place ? "There were" : `${name} had`;
      const groups = `${start} ${kind} and ${count(b, thing, otherKind)}`;
      return `${had} ${groups}${place ? ` ${place}` : ""}. ${thenLoss} ${say.askEnd}`;
    }
    default: {
      const word = situation === "two_more_total" ? "more" : "fewer";
      return `${name} has ${count(start, thing)}. ${other} has ${b} ${word} than ${name}. How many ${many} do they have in all?`;
    }
  }
}

/**
 * A story that needs two steps, in the order in which they happen. All numbers are 2 or more. The
 * stories about two children have no third number.
 */
export function makeTwoStepProblem(
  situation: TwoStepSituation,
  numbers: [start: number, b: number, c: number],
  cast: Cast,
): { text: string; steps: [Step, Step] } {
  return {
    text: makeTwoStepText(situation, numbers, cast),
    steps: stepsOf(situation, numbers, cast.names),
  };
}
