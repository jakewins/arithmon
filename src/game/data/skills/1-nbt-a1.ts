/**
 * Procedural problem generator for 1.NBT.A.1:
 * "Count to 120, starting at any number less than 120"
 */
import type { PerseusProblem, ProblemWidget, RadioWidget } from "../problems";
import { shuffle } from "../radio-helpers";

const MAX = 120;
/** Lower numbers are too easy for grade 1. */
const MIN = 11;
/** Numbers in a row, with the missing one. */
const LENGTH = 4;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

interface Row {
  variant: string;
  title: string;
  numbers: number[];
  /** The place of the missing number. */
  missing: number;
  step: 1 | -1 | 10;
}

/** Half of the rows go over 100, and half have the missing number at the step to a new ten. */
function pickRowByOnes(missing: number, step: 1 | -1): number[] {
  const isOver100 = Math.random() < 0.5;
  const isNewTen = Math.random() < 0.5;
  const from = missing === 0 ? 1 : missing - 1;
  for (;;) {
    const lowest = randInt(MIN, MAX - LENGTH + 1);
    const numbers = Array.from({ length: LENGTH }, (_, i) => lowest + i);
    if (step === -1) numbers.reverse();
    const hasNewTen = Math.floor(numbers[from] / 10) !== Math.floor(numbers[missing] / 10);
    if (Math.max(...numbers) > 100 === isOver100 && hasNewTen === isNewTen) return numbers;
  }
}

function pickRow(): Row {
  const roll = Math.random();
  const last = LENGTH - 1;
  if (roll < 0.2) {
    const lowest = Math.random() < 0.3 ? randInt(8, 9) : randInt(1, 9);
    const numbers = Array.from({ length: LENGTH }, (_, i) => (lowest + i) * 10);
    const missing = randInt(1, last);
    return { variant: "by_tens", title: "Count by tens:", numbers, missing, step: 10 };
  }
  if (roll < 0.45) {
    const numbers = pickRowByOnes(last, 1);
    return { variant: "next", title: "Count by ones:", numbers, missing: last, step: 1 };
  }
  if (roll < 0.75) {
    const missing = randInt(0, last - 1);
    const numbers = pickRowByOnes(missing, 1);
    return { variant: "missing", title: "Which number is missing?", numbers, missing, step: 1 };
  }
  const numbers = pickRowByOnes(last, -1);
  return { variant: "back", title: "Count back by ones:", numbers, missing: last, step: -1 };
}

/** Wrong choices are not in the row, or the right one would be easy to find. */
function makeChoices({ numbers, missing, step }: Row): RadioWidget {
  const answer = numbers[missing];
  const isNew = (n: number) => n >= 0 && n <= MAX && !numbers.includes(n);
  let wrong: number[];
  if (step === 10) {
    // How many are below the answer is random, so its place by size tells nothing.
    const tens = Array.from({ length: MAX / 10 + 1 }, (_, i) => i * 10).filter(isNew);
    const below = tens.filter((n) => n < answer).reverse();
    const above = tens.filter((n) => n > answer);
    const countBelow = randInt(Math.max(0, 3 - above.length), Math.min(3, below.length));
    wrong = [...below.slice(0, countBelow), ...above.slice(0, 3 - countBelow)];
  } else {
    // One ten off, near, and both. So no digit is there more often than another.
    const [near] = shuffle([-5, -4, -2, -1, 1, 2, 4, 5]).filter((offset) => isNew(answer + offset));
    const [ten] = shuffle([-10, 10]).filter((offset) =>
      [answer, answer + near].every((n) => isNew(n + offset)),
    );
    wrong = [answer + ten, answer + near, answer + near + ten];
  }
  const choices = [answer, ...wrong].map((n) => ({ content: `${n}`, correct: n === answer }));
  return { type: "radio", options: { choices: shuffle(choices) } };
}

/** How to get from a number to the one after or before it, without the answer. */
function stepHint(from: number, isUp: boolean): string {
  const to = isUp ? from + 1 : from - 1;
  if (Math.max(from, to) === 100) {
    return isUp
      ? "$99$ is the last number\nwith two digits."
      : "The number before $100$\nhas two digits.";
  }
  if (Math.floor(from / 10) === Math.floor(to / 10)) return "Only the last digit changes.";
  return isUp
    ? `After $${from}$ a new ten starts.\nThe last digit is $0$ again.`
    : `Before $${from}$ the tens go down.\nThe last digit is $9$.`;
}

function makeHints({ numbers, missing, step }: Row): string[] {
  const answer = numbers[missing];
  const worked = `$${numbers.join(", ")}$.\nThe answer is $${answer}$.`;
  if (step === 10) {
    const from = answer - 10;
    const tens = from / 10;
    return [
      "Each number is $10$ more.",
      `$${from}$ is $${tens}$ ${tens === 1 ? "ten" : "tens"}.\nAdd one more ten.`,
      worked,
    ];
  }
  const isUp = step === 1 && missing > 0;
  const from = isUp ? answer - 1 : answer + 1;
  return [
    `Which number comes right\n${isUp ? "after" : "before"} $${from}$?`,
    stepHint(from, isUp),
    worked,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const row = pickRow();
  const { variant, title, numbers, missing } = row;
  const answer = numbers[missing];
  const shown = numbers.map((n, i) => (i === missing ? "?" : n)).join(", ");

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeChoices(row)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `1-nbt-a1-gen-${++counter}`,
    standard: "1.NBT.A.1",
    variant,
    question: {
      content: `**${title}\n$${shown}$**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: makeHints(row).map((content) => ({ content })),
  };
}
