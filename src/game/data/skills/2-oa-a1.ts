/**
 * Procedural problem generator for 2.OA.A.1:
 * "Use addition and subtraction within 100 to solve one- and two-step word problems". The
 * stories with two steps are a skill of their own, in `2-oa-a1-two-steps.ts`.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";
import {
  makeWordProblem,
  pickCastOfMany,
  SITUATIONS,
  type Situation,
  type WordProblem,
} from "../word-problems";

const MAX = 100;
/** The total is at least this, so that the story is not one of 1.OA.A.1. */
const MIN_TOTAL = 21;
/** How often a story to compare has the harder wording. */
const HARD_SHARE = 0.4;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pickSituation(): Situation {
  const situation = SITUATIONS[randInt(0, SITUATIONS.length - 1)];
  const isHard = Math.random() < HARD_SHARE;
  if (isHard && situation === "compare_bigger") return "compare_bigger_fewer";
  if (isHard && situation === "compare_smaller") return "compare_smaller_more";
  return situation;
}

/** The hint "100 is 10 tens" would name the answer to 100 - 90. */
export function isGivenAway(whole: number, known: number): boolean {
  return whole === 100 && known === 90;
}

/** Half of the stories have a number that is easy to add: a few ones, or only tens. */
function pickParts(): [number, number] {
  const roll = Math.random();
  const easy = roll < 0.3 ? randInt(2, 9) : roll < 0.5 ? 10 * randInt(1, 5) : randInt(11, 60);
  const other = randInt(Math.max(MIN_TOTAL - easy, 11), MAX - easy);
  if (isGivenAway(easy + other, Math.max(easy, other))) return pickParts();
  return Math.random() < 0.5 ? [easy, other] : [other, easy];
}

function tensOf(n: number): number {
  return n - (n % 10);
}

/** `count(1, "ten")` gives "$1$ ten". */
function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

/** The tens and the ones, then both together. */
export function plusSteps(a: number, b: number): [string, string] {
  const [tens, ones] = [tensOf(a) + tensOf(b), (a % 10) + (b % 10)];
  const add = [
    ...(a >= 10 && b >= 10 ? [`Add the tens: $${tensOf(a)} + ${tensOf(b)}$.`] : []),
    ...(a % 10 && b % 10 ? [`Add the ones: $${a % 10} + ${b % 10}$.`] : []),
  ];
  const newTen =
    ones === 10 ? "$10$ is $1$ ten.\n" : `$${ones}$ is $1$ ten and ${count(ones - 10, "one")}.\n`;
  const sum = ones === 0 ? `$${a} + ${b}` : `$${tens} + ${ones}`;
  // A few ones and only tens: 2 + 50.
  if (add.length === 0) add.push("Only the ones change.\nThe tens stay the same.");
  return [add.join("\n"), `${ones >= 10 ? newTen : ""}${sum} = ${a + b}$.`];
}

/** Takes away the tens, then the ones down to a ten, then the rest. */
export function minusSteps(total: number, part: number): [string, string] {
  const answer = total - part;
  const worked = `$${total} - ${part} = ${answer}$.`;
  if (answer < 10) return [`They are close.\nCount up from $${part}$ to $${total}$.`, worked];

  const [tens, ones] = [tensOf(part), part % 10];
  if (ones === 0) {
    const away = `Take away ${count(tens / 10, "ten")}.`;
    const step =
      total === 100 ? `$100$ is $10$ tens.\n${away}` : `${away}\nThe ones stay the same.`;
    return [step, worked];
  }

  const start = total - tens;
  const toTen = start % 10;
  const rest = ones - toTen;
  const first = tens
    ? `$${total} - ${tens} = ${start}$.\nNow take away $${ones}$ more`
    : `Take away $${ones}$`;
  if (toTen > 0 && rest > 0) {
    return [
      `${first}:\nfirst $${toTen}$, then $${rest}$.`,
      `$${start} - ${toTen} = ${start - toTen}$.\n$${start - toTen} - ${rest} = ${answer}$.`,
    ];
  }
  if (tens) return [`${first}.`, `$${start} - ${ones} = ${answer}$.`];
  const step = toTen
    ? `Take $${ones}$ from the $${toTen}$ ones.\nThe tens stay the same.`
    : `$${total}$ is $${total - 10}$ and $10$.\nTake $${ones}$ from the $10$.`;
  return [step, worked];
}

/** What to work out, if the equation does not say it. */
function wayTo(situation: Situation, a: number, b: number): string | null {
  const whole = a + b;
  switch (situation) {
    case "add_to_change":
    case "take_from_change":
    case "put_together_part":
    case "compare_difference":
      return `Take $${a}$ from $${whole}$:\n$${whole} - ${a}$.`;
    case "add_to_start":
      return `Take the $${b}$ away again:\n$${whole} - ${b}$.`;
    case "take_from_start":
      return `Put the $${b}$ back:\n$${a} + ${b}$.`;
    default:
      return null;
  }
}

function makeHints(situation: Situation, a: number, b: number, story: WordProblem): string[] {
  const { answer, lead, equation } = story;
  const whole = a + b;
  const way = wayTo(situation, a, b);
  const [step, last] = answer === whole ? plusSteps(a, b) : minusSteps(whole, whole - answer);
  return [
    `${lead.replace(". ", ".\n")}\n$${equation}$`,
    ...(way ? [way] : []),
    step,
    `${last}\nThe answer is $${answer}$.`,
  ];
}

/** The wrong sign first, then a ten that is lost or not opened, then a number from the story. */
export function mistakesFor(a: number, b: number, answer: number): number[] {
  const whole = a + b;
  const makesTen = (a % 10) + (b % 10) >= 10;
  const nearTens = shuffle([answer - 10, answer + 10]);
  if (answer === whole)
    return [Math.abs(a - b), ...(makesTen ? [whole - 10] : []), ...shuffle([a, b]), ...nearTens];
  const known = whole - answer;
  // Took the smaller digit from the bigger one.
  const digits = tensOf(whole) - tensOf(known) + Math.abs((whole % 10) - (known % 10));
  return [whole + known, ...(makesTen ? shuffle([answer + 10, digits]) : []), known, ...nearTens];
}

let counter = 0;

export function generate(): PerseusProblem {
  const situation = pickSituation();
  const [a, b] = pickParts();
  const story = makeWordProblem(situation, a, b, pickCastOfMany(situation));
  const { text, answer } = story;

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, MAX, mistakesFor(a, b, answer))
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-oa-a1-gen-${++counter}`,
    standard: "2.OA.A.1",
    variant: situation,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: makeHints(situation, a, b, story).map((content) => ({ content })),
  };
}
