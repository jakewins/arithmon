/**
 * Procedural problem generator for 1.NBT.C.4:
 * "Add within 100, including adding a two-digit number and a one-digit
 * number, and adding a two-digit number and a multiple of 10."
 *
 * Sub-types:
 * - Two-digit + one-digit: e.g. 34 + 5 = 39 (sum ≤ 99)
 * - Two-digit + multiple of 10: e.g. 23 + 40 = 63 (sum ≤ 99)
 * - Number-line variant (two tens): "Show 30 + 20 on the number line"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, sumMistakes } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const NL_PHRASINGS = [
  (a: number, b: number) => `**Show $${a} + ${b}$ on the number line.**`,
  (a: number, b: number) => `**Find $${a} + ${b}$ on the number line.**`,
];

const TEXT_PHRASINGS = [
  (a: number, b: number) => `What is $${a} + ${b}$?`,
  (a: number, b: number) => `Solve: $${a} + ${b}$`,
];

/** `inTens(30)` gives "$3$ tens". */
function inTens(n: number): string {
  return `$${n / 10}$ ${n === 10 ? "ten" : "tens"}`;
}

function inOnes(n: number): string {
  return `$${n}$ ${n === 1 ? "one" : "ones"}`;
}

function addTensHints(a: number, b: number): string[] {
  const ones = a % 10;
  const tens = a - ones;
  const sum = `${inTens(tens)} and ${inTens(b)} is ${inTens(tens + b)}.`;
  if (ones === 0) return [`$${a}$ is ${inTens(a)}.\n$${b}$ is ${inTens(b)}.`, sum];
  return [
    `$${a}$ is ${inTens(tens)} and ${inOnes(ones)}.\n$${b}$ is ${inTens(b)}.`,
    `${sum}\nYou still have ${inOnes(ones)}.`,
  ];
}

function addOnesHints(a: number, b: number): string[] {
  const tens = a - (a % 10);
  const ones = (a % 10) + b;
  return [
    `Add the ones first: $${a % 10} + ${b} = ${ones}$.`,
    ones < 10
      ? `Now add the ${inTens(tens)}: $${tens} + ${ones} = ${a + b}$.`
      : `$${ones}$ is $1$ ten and ${inOnes(ones - 10)}.\n${inTens(tens)} and $1$ ten is ${inTens(tens + 10)}.`,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const isTensVariant = Math.random() < 0.5;
  const isNumberLine = isTensVariant && Math.random() < 0.2;
  let a: number;
  let b: number;

  if (isNumberLine) {
    // Two tens, sum ≤ 90: the line stops only at tens.
    b = randInt(1, 8) * 10;
    a = randInt(1, 9 - b / 10) * 10;
  } else if (isTensVariant) {
    // Two-digit + multiple of 10, sum ≤ 99
    const tens = randInt(1, 8) * 10; // 10, 20, ..., 80
    a = randInt(10, 99 - tens);
    b = tens;
  } else {
    // Two-digit + one-digit, sum ≤ 99
    const ones = randInt(1, 9);
    a = randInt(10, 99 - ones);
    b = ones;
  }

  const answer = a + b;
  const id = `1-nbt-c4-gen-${++counter}`;

  const roll = Math.random();
  let widget: ProblemWidget;
  let widgetKey: string;
  let phrasing: string;

  if (isNumberLine) {
    widget = {
      type: "number-line",
      options: { range: [0, 100], step: 10, labelStep: 10, answer },
    };
    widgetKey = "number-line 1";
    phrasing = pick(NL_PHRASINGS)(a, b);
  } else if (roll < (isTensVariant ? 0.31 : 0.45)) {
    // For tens: changed the ones digit (23 + 40 = 27), or one ten off.
    const mistakes = isTensVariant
      ? [a + b / 10, Math.abs(a - b), answer - 10, answer + 10]
      : sumMistakes(a, b);
    widget = makeRadioWidget(answer, 10, 99, mistakes);
    widgetKey = "radio 1";
    phrasing = `**${pick(TEXT_PHRASINGS)(a, b)}**`;
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
    phrasing = `**${pick(TEXT_PHRASINGS)(a, b)}**`;
  }

  const hints = isTensVariant ? addTensHints(a, b) : addOnesHints(a, b);

  return {
    id,
    standard: "1.NBT.C.4",
    variant: isTensVariant ? "add_tens" : "add_ones",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [...hints, `$${a} + ${b} = ${answer}$.\nThe answer is $${answer}$.`].map((content) => ({
      content,
    })),
  };
}
