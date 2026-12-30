/**
 * Procedural problem generator for 1.NBT.C.6:
 * "Subtract multiples of 10 in the range 10-90 from multiples of 10 in the range 10-90"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

const MAX_TENS = 9;
const ZERO_SHARE = 0.07;

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** "1 ten", "3 tens" */
function tens(n: number): string {
  return `$${n}$ ${n === 1 ? "ten" : "tens"}`;
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  mistakes: number[];
  max: number;
}

/** Even over all pairs, but for the few with nothing left. */
function pickTens(): [number, number] {
  if (Math.random() < ZERO_SHARE) {
    const all = randInt(1, MAX_TENS);
    return [all, all];
  }
  const [a, b] = [randInt(1, MAX_TENS), randInt(1, MAX_TENS)];
  return a === b ? pickTens() : [Math.max(a, b), Math.min(a, b)];
}

/** Multiples of 10 near the answer, so that it is not the only one that ends in 0. */
function nearTens(answer: number): number[] {
  return [-10, 10, -20, 20, -30, 30].map((offset) => answer + offset);
}

function takeAway(a: number, b: number): Task {
  const [from, less, answer] = [a * 10, b * 10, (a - b) * 10];
  return {
    variant: "take_away",
    text: pick([
      `What is $${from} - ${less}$?`,
      `Solve: $${from} - ${less}$`,
      `$${from} - ${less} = ?$`,
    ]),
    answer,
    hints: [
      `$${from}$ is ${tens(a)}.\n$${less}$ is ${tens(b)}.`,
      `${tens(a)} take away ${tens(b)}\nis ${tens(a - b)}.`,
      `$${from} - ${less} = ${answer}$.\nThe answer is $${answer}$.`,
    ],
    // The zero forgotten, or added.
    mistakes: [...shuffle([a - b, from + less]), ...nearTens(answer)],
    max: 90,
  };
}

function takeAwayInTens(a: number, b: number): Task {
  const answer = a - b;
  return {
    variant: "in_tens",
    text: `${tens(a)} $-$ ${tens(b)} = ? tens`,
    answer,
    hints: [
      `Start with ${tens(a)}.\nTake ${tens(b)} away.`,
      `What is $${a} - ${b}$?`,
      `$${a} - ${b} = ${answer}$,\nso ${tens(answer)} ${answer === 1 ? "is" : "are"} left.\nThe answer is $${answer}$.`,
    ],
    mistakes: [a + b, answer - 1, answer + 1],
    max: MAX_TENS,
  };
}

function findTakenAway(a: number, b: number): Task {
  const [from, answer, left] = [a * 10, b * 10, (a - b) * 10];
  return {
    variant: "missing_part",
    text: `$${from} - ? = ${left}$`,
    answer,
    hints: [
      `$${from}$ is ${tens(a)}.\n$${left}$ is ${tens(a - b)}.`,
      `${tens(a)} take away how many tens leaves ${tens(a - b)}?`,
      `${tens(a)} take away ${tens(b)}\nis ${tens(a - b)}.\n$${from} - ${answer} = ${left}$.\nThe answer is $${answer}$.`,
    ],
    mistakes: [...shuffle([b, from + left, left]), ...nearTens(answer)],
    max: 90,
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const makeTask = pick([takeAway, takeAway, takeAwayInTens, findTakenAway]);
  const { variant, text, answer, hints, mistakes, max } = makeTask(...pickTens());

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 0, max, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `1-nbt-c6-gen-${++counter}`,
    standard: "1.NBT.C.6",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
