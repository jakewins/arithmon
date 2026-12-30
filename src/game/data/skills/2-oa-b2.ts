/**
 * Procedural problem generator for 2.OA.B.2:
 * "Fluently add and subtract within 20 using mental strategies"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { differenceMistakes, makeRadioWidget, sumMistakes } from "../radio-helpers";

type Pair = [number, number];

const DIGITS = Array.from({ length: 10 }, (_, n) => n);
const PAIRS = DIGITS.flatMap((a) => DIGITS.map((b): Pair => [a, b]));
const OVER_TEN = PAIRS.filter(([a, b]) => a + b > 10);
const WITH_ZERO = PAIRS.filter(([a, b]) => a * b === 0);
const UP_TO_TEN = PAIRS.filter(([a, b]) => a * b > 0 && a + b <= 10);

const NO_CHANGE = "Zero changes nothing.";

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function pickPair(): Pair {
  const roll = Math.random();
  if (roll < 0.7) return pick(OVER_TEN);
  return pick(roll < 0.97 ? UP_TO_TEN : WITH_ZERO);
}

/** The question without its widget, and all that depends on it. */
interface Fact {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  mistakes: number[];
}

function plusHints(a: number, b: number): string[] {
  const [sum, bigger, smaller] = [a + b, Math.max(a, b), Math.min(a, b)];
  const worked = `$${a} + ${b} = ${sum}$`;
  if (smaller === 0) return [NO_CHANGE, `${worked}.`];
  if (a === b && a <= 5) {
    return [`Show $${a}$ ${a === 1 ? "finger" : "fingers"}\non each hand.`, `${worked}.`];
  }
  if (bigger - smaller === 1 && smaller > 2) {
    const double = 2 * smaller;
    return [
      "Do you know a double\nthat is close?",
      `$${smaller} + ${smaller} = ${double}$.\n$${bigger}$ is $1$ more than $${smaller}$.`,
      `$${double} + 1 = ${sum}$,\nso ${worked}.`,
    ];
  }
  if (sum > 10) {
    const toTen = 10 - bigger;
    return [
      `$${bigger}$ needs $${toTen}$ more to make $10$.\nTake it from the $${smaller}$.`,
      `$10 + ${sum - 10} = ${sum}$,\nso ${worked}.`,
    ];
  }
  return [`Start at $${bigger}$.\nCount up $${smaller}$.`, `${worked}.`];
}

/** How to find the other part of a total, before the worked answer. */
function otherPartHints(total: number, part: number): string[] {
  const other = total - part;
  if (part === other) return [`Which double makes $${total}$?`];
  if (total <= 10) return [`Count up from $${part}$ to $${total}$.`];
  const [toTen, rest] = [10 - part, total - 10];
  return [
    `$${part}$ needs $${toTen}$ more to make $10$.\n$10$ needs $${rest}$ more to make $${total}$.`,
    `$${toTen} + ${rest} = ${other}$`,
  ];
}

/** Puts the last step in front of the worked answer, as one hint. */
function withWorked([first, step]: string[], worked: string): string[] {
  return [first, step ? `${step},\nso ${worked}.` : `${worked}.`];
}

function makePlus(a: number, b: number): Fact {
  return {
    variant: "plus",
    text: pick([`$${a} + ${b} = ?$`, `What is $${a} + ${b}$?`]),
    answer: a + b,
    hints: plusHints(a, b),
    mistakes: sumMistakes(a, b),
  };
}

function makeMinus(part: number, answer: number): Fact {
  const total = part + answer;
  const worked = `$${total} - ${part} = ${answer}$`;
  const makeHints = () => {
    if (part === 0) return [NO_CHANGE, `${worked}.`];
    if (answer === 0) return [`Take away all $${total}$.\nWhat is left?`, `${worked}.`];
    if (total <= 10 && part <= 2) return [`Count back $${part}$ from $${total}$.`, `${worked}.`];
    const plusFact = `Think of the plus fact:\n$${part} + ? = ${total}$.`;
    return [plusFact, ...withWorked(otherPartHints(total, part), worked)];
  };
  return {
    variant: "minus",
    text: pick([`$${total} - ${part} = ?$`, `What is $${total} - ${part}$?`]),
    answer,
    hints: makeHints(),
    mistakes: differenceMistakes(total, part),
  };
}

function makeMissing(part: number, answer: number): Fact {
  const total = part + answer;
  const isFirst = Math.random() < 0.5;
  const write = (n: number | string) =>
    isFirst ? `$${n} + ${part} = ${total}$` : `$${part} + ${n} = ${total}$`;
  const hasZero = part * answer === 0;
  return {
    variant: "missing",
    text: write("?"),
    answer,
    hints: withWorked(hasZero ? [NO_CHANGE] : otherPartHints(total, part), write(answer)),
    // Added, one ten off, or one off.
    mistakes: [total + part, answer + 10, answer - 1, answer + 1, total],
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const [a, b] = pickPair();
  const roll = Math.random();
  const makeFact = roll < 0.4 || a + b === 0 ? makePlus : roll < 0.75 ? makeMinus : makeMissing;
  const { variant, text, answer, hints, mistakes } = makeFact(a, b);

  const useRadio = Math.random() < 0.25;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 0, 20, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-oa-b2-gen-${++counter}`,
    standard: "2.OA.B.2",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
