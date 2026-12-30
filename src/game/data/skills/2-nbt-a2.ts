/**
 * Procedural problem generator for 2.NBT.A.2:
 * "Count within 1000; skip-count by 5s, 10s, and 100s"
 */
import type { PerseusProblem, ProblemWidget, RadioWidget } from "../problems";
import { shuffle } from "../radio-helpers";

const MAX = 1000;
/** Numbers in a row, with the missing one. */
const LENGTH = 4;

interface Count {
  step: number;
  /** As in "Count by fives:". */
  name: string;
  /** Lower numbers are in 1.NBT.A.1. */
  min: number;
}

const COUNTS: Count[] = [
  { step: 1, name: "ones", min: 101 },
  { step: 5, name: "fives", min: 5 },
  { step: 10, name: "tens", min: 60 },
  { step: 100, name: "hundreds", min: 100 },
];

interface Row {
  numbers: number[];
  /** The place of the missing number. Never the first, so the number before it is always there. */
  missing: number;
  step: number;
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function hundredOf(n: number): number {
  return Math.floor(n / 100);
}

/** In half of the rows the missing number starts a new hundred, which is the hard part. */
function pickRow({ step, min }: Count, missing: number): Row {
  const isNewHundred = Math.random() < 0.5;
  for (;;) {
    const first = step * randInt(min / step, MAX / step - LENGTH + 1);
    const numbers = Array.from({ length: LENGTH }, (_, i) => first + i * step);
    const [before, answer] = [numbers[missing - 1], numbers[missing]];
    const isRight = (hundredOf(before) !== hundredOf(answer)) === isNewHundred;
    if (step === 100 || isRight) return { numbers, missing, step };
  }
}

/** Wrong choices are not in the row, or the right one would be easy to find. */
function makeChoices({ numbers, missing, step }: Row): RadioWidget {
  const [before, answer] = [numbers[missing - 1], numbers[missing]];
  // The old hundred again, such as 600 after 690, or a wrong step. Only one of each, because
  // 505 and 510 beside 600 would show which number is right.
  const wrongSteps = COUNTS.map((count) => count.step).filter((other) => other !== step);
  const mistakes = [
    ...(hundredOf(before) !== hundredOf(answer) ? [answer - 100] : []),
    before + shuffle(wrongSteps)[0],
  ];
  const near = shuffle([step, 2 * step, 3 * step, 4 * step, 5 * step, 10, 100]);
  const candidates = [...mistakes, ...near.flatMap((n) => [answer - n, answer + n])];
  const wrong = [...new Set(candidates)].filter((n) => n > 0 && n <= MAX && !numbers.includes(n));
  // How many are below the answer is random, so its place by size tells nothing.
  const [below, above] = [wrong.filter((n) => n < answer), wrong.filter((n) => n > answer)];
  const countBelow = randInt(Math.max(0, 3 - above.length), Math.min(3, below.length));
  const offered = [answer, ...below.slice(0, countBelow), ...above.slice(0, 3 - countBelow)];
  const choices = offered.map((n) => ({ content: `${n}`, correct: n === answer }));
  return { type: "radio", options: { choices: shuffle(choices) } };
}

function makeHints({ numbers, missing, step }: Row): string[] {
  const [before, answer] = [numbers[missing - 1], numbers[missing]];
  const [low, high] = missing > 1 ? numbers : numbers.slice(missing + 1);
  const isNewHundred = hundredOf(before) !== hundredOf(answer);
  const isCarry = step < 100 && isNewHundred;
  const stepHint = `Each number is $${step}$ more.`;
  return [
    `Look at $${low}$ and $${high}$.\nHow much more is $${high}$?`,
    isCarry ? `${stepHint}\n$${before % 100}$ and $${step}$ more is $100$.` : stepHint,
    `$${before}$ and $${step}$ more is $${answer}$.`,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const count = COUNTS[randInt(0, COUNTS.length - 1)];
  const isNext = Math.random() < 0.5;
  const row = pickRow(count, isNext ? LENGTH - 1 : randInt(1, LENGTH - 2));
  const answer = row.numbers[row.missing];
  const title = isNext ? `Count by ${count.name}:` : "Which number is missing?";
  const shown = row.numbers.map((n) => (n === answer ? "?" : n)).join(", ");

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeChoices(row)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-nbt-a2-gen-${++counter}`,
    standard: "2.NBT.A.2",
    variant: `${count.name}_${isNext ? "next" : "missing"}`,
    question: {
      content: `**${title}\n$${shown}$**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: makeHints(row).map((content) => ({ content })),
  };
}
