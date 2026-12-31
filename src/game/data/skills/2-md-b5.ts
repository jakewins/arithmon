/**
 * Procedural problem generator for 2.MD.B.5:
 * "Use addition and subtraction within 100 to solve word problems involving lengths that are given
 * in the same units". Every story has one step, and small numbers come more often than big ones.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";
import { minusSteps, mistakesFor, plusSteps } from "./2-oa-a1";
import { randInt } from "./2-nbt-b7";

type Unit = "inches" | "feet" | "centimeters" | "meters";
type Range = [number, number];

/** The sizes are what a child can meet, so no worm is 90 feet long. */
interface Thing {
  name: string;
  unit: Unit;
  size: Range;
}

/** What gets shorter. `action` comes before the length that goes away. */
const TO_CUT: (Thing & { action: string })[] = [
  { name: "rope", unit: "feet", size: [8, 90], action: "You cut off" },
  { name: "ribbon", unit: "inches", size: [8, 60], action: "You cut off" },
  { name: "string", unit: "centimeters", size: [10, 100], action: "You cut off" },
  { name: "stick", unit: "inches", size: [8, 40], action: "You break off" },
  { name: "path", unit: "meters", size: [10, 100], action: "You walk" },
];

/** What gets longer or taller. The size is the one at the end. */
const TO_GROW: (Thing & { action: string; word: "long" | "tall" })[] = [
  { name: "plant", unit: "inches", size: [6, 40], action: "It grows", word: "tall" },
  { name: "tree", unit: "feet", size: [8, 80], action: "It grows", word: "tall" },
  { name: "snake", unit: "inches", size: [10, 60], action: "It grows", word: "long" },
  { name: "fence", unit: "feet", size: [8, 60], action: "You add", word: "long" },
  { name: "tower", unit: "centimeters", size: [10, 100], action: "You add", word: "tall" },
];

/** Things to compare, in one unit. */
const PAIRS: { unit: Unit; longer: [string, Range]; shorter: [string, Range] }[] = [
  { unit: "inches", longer: ["snake", [14, 60]], shorter: ["worm", [3, 12]] },
  { unit: "centimeters", longer: ["pencil", [11, 19]], shorter: ["crayon", [5, 10]] },
  { unit: "feet", longer: ["bus", [30, 45]], shorter: ["car", [11, 17]] },
  { unit: "feet", longer: ["shark", [9, 20]], shorter: ["seal", [4, 7]] },
  { unit: "feet", longer: ["whale", [40, 95]], shorter: ["boat", [12, 38]] },
];

interface Story {
  variant: string;
  text: string;
  /** The longest length, and the one that is not asked for. */
  whole: number;
  known: number;
  isPlus?: boolean;
  /** The hint that tells what to work out. */
  lead: string;
  /** The equation of the lead has a plus, but the way to the answer is a minus. */
  isTurned?: boolean;
}

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function pickRange(): Range {
  const roll = Math.random();
  return roll < 0.65 ? [6, 20] : roll < 0.9 ? [21, 50] : [51, 100];
}

/** A thing, and a size for it that is small more often than big. */
function pickSized<T>(things: T[], sizeOf: (thing: T) => Range): { thing: T; whole: number } {
  for (;;) {
    const [min, max] = pickRange();
    const thing = pick(things);
    const [least, most] = sizeOf(thing);
    if (least <= max && most >= min)
      return { thing, whole: randInt(Math.max(min, least), Math.min(max, most)) };
  }
}

function pickPart(whole: number): number {
  for (;;) {
    const part = randInt(2, whole - 2);
    if (2 * part !== whole) return part;
  }
}

function makeCut(): Story {
  const { thing, whole } = pickSized(TO_CUT, ({ size }) => size);
  const { name, unit, action } = thing;
  const known = pickPart(whole);
  return {
    variant: "cut",
    text: `A ${name} is $${whole}$ ${unit} long. ${action} $${known}$ ${unit}. How many ${unit} are left?`,
    whole,
    known,
    lead: `Draw a line for the ${name}.\n${name === "path" ? "You walk a part of it" : "A part of it goes away"}.\n$${whole} - ${known} = ?$`,
  };
}

function makeGrow(): Story {
  const { thing, whole } = pickSized(TO_GROW, ({ size }) => size);
  const { name, unit, action, word } = thing;
  const start = pickPart(whole);
  const known = whole - start;
  return {
    variant: "grow",
    text: `A ${name} is $${start}$ ${unit} ${word}. ${action} $${known}$ ${unit}. How many ${unit} ${word} is it now?`,
    whole,
    known,
    isPlus: true,
    lead: `Draw a line for the ${name}.\nThen make it ${word}er.\n$${start} + ${known} = ?$`,
  };
}

function makeCompare(): Story {
  const { thing: pair, whole } = pickSized(PAIRS, ({ longer }) => longer[1]);
  const { unit, longer, shorter } = pair;
  const [least, most] = shorter[1];
  const known = randInt(least, Math.min(most, whole - 2));
  const tell = (name: string, size: number) => `A ${name} is $${size}$ ${unit} long.`;
  const sentences = [tell(longer[0], whole), tell(shorter[0], known)];
  if (Math.random() < 0.5) sentences.reverse();
  const asked = Math.random() < 0.6 ? `longer is the ${longer[0]}` : `shorter is the ${shorter[0]}`;
  return {
    variant: "compare",
    text: `${sentences.join(" ")} How many ${unit} ${asked}?`,
    whole,
    known,
    lead: `Draw one line for each.\nHow far apart are the ends?\n$${known} + ? = ${whole}$`,
    isTurned: true,
  };
}

function makeNeed(): Story {
  const { thing, whole } = pickSized(TO_CUT.slice(0, 3), ({ size }) => size);
  const { name, unit } = thing;
  const known = pickPart(whole);
  return {
    variant: "need",
    text: `You need $${whole}$ ${unit} of ${name}. You have $${known}$ ${unit}. How many more ${unit} do you need?`,
    whole,
    known,
    lead: `Draw a line for all of it.\nMark the part you have.\n$${known} + ? = ${whole}$`,
    isTurned: true,
  };
}

function makeGrown(): Story {
  const { thing, whole } = pickSized(TO_GROW.slice(0, 3), ({ size }) => size);
  const { name, unit, word } = thing;
  const known = pickPart(whole);
  return {
    variant: "grown",
    text: `A ${name} was $${known}$ ${unit} ${word}. Now it is $${whole}$ ${unit} ${word}. How many ${unit} did it grow?`,
    whole,
    known,
    lead: `Draw a line for each size.\nHow much is new?\n$${known} + ? = ${whole}$`,
    isTurned: true,
  };
}

/** A hint would name the answer: 12 - 6, 41 - 21, where 20 goes away first, or 100 - 90, where 100 is 10 tens. */
function isGivenAway({ whole, known, isPlus }: Story): boolean {
  if (isPlus) return false;
  return [known, known - (known % 10)].includes(whole - known) || (whole === 100 && known === 90);
}

function makeStory(): Story {
  for (;;) {
    const story = pick([makeCut, makeGrow, makeCompare, makeNeed, makeGrown])();
    if (!isGivenAway(story)) return story;
  }
}

/** For a sum with a number under 10: to the next ten, then the rest. */
function addOnes(a: number, b: number): string[] {
  const toTen = 10 - (a % 10);
  const sum = `$${a} + ${b} = ${a + b}$.`;
  if (a % 10 === 0 || a + b === 10) return [sum];
  if (b < toTen)
    return a < 10 ? [sum] : [`Add the ones:\n$${a % 10} + ${b} = ${(a % 10) + b}$.`, sum];
  if (b === toTen) return [`$${a % 10}$ and $${b}$ make $10$.`, sum];
  return [
    `First add $${toTen}$ to make $${a + toTen}$,\nthen $${b - toTen}$ more.`,
    `$${a} + ${toTen} = ${a + toTen}$.\n$${a + toTen} + ${b - toTen} = ${a + b}$.`,
  ];
}

/** The way to a sum up to 100, with the bigger number first if one is under 10. */
export function plusHints(a: number, b: number): string[] {
  if (Math.min(a, b) >= 10) return plusSteps(a, b);
  if (b <= a) return addOnes(a, b);
  return [`Begin with the $${b}$:\n$${b} + ${a}$.`, ...addOnes(b, a)];
}

/** From one number to the other by way of the next ten: 7 to 15 is 3 + 5. */
export function countUp(from: number, to: number): string[] {
  const ten = from - (from % 10) + 10;
  if (from % 10 === 0 || ten >= to)
    return [`Count up from $${from}$ to $${to}$.`, `$${to} - ${from} = ${to - from}$.`];
  return [
    `Count up from $${from}$ to $${to}$.\nFrom $${from}$ to $${ten}$ is $${ten - from}$.\nFrom $${ten}$ to $${to}$ is $${to - ten}$.`,
    `$${ten - from} + ${to - ten} = ${to - from}$.`,
  ];
}

function stepsFor({ whole, known, isPlus, isTurned }: Story): string[] {
  if (!isPlus && whole - known < 10) return countUp(known, whole);
  if (!isPlus) {
    const turn = `Take $${known}$ from $${whole}$:\n$${whole} - ${known}$.`;
    return [...(isTurned ? [turn] : []), ...minusSteps(whole, known)];
  }
  return plusHints(whole - known, known);
}

let counter = 0;

export function generate(): PerseusProblem {
  const story = makeStory();
  const { variant, text, whole, known, isPlus, lead } = story;
  const answer = isPlus ? whole : whole - known;
  const steps = stepsFor(story);
  const last = steps.pop()!;

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, 100, mistakesFor(whole - known, known, answer))
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-md-b5-gen-${++counter}`,
    standard: "2.MD.B.5",
    variant,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [lead, ...steps, `${last}\nThe answer is $${answer}$.`].map((content) => ({
      content,
    })),
  };
}
