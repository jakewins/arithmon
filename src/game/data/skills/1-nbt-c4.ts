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

  const hint = isTensVariant
    ? "Adding tens is like counting by tens."
    : "Add the ones first. Do you need to regroup?";

  return {
    id,
    standard: "1.NBT.C.4",
    variant: isTensVariant ? "add_tens" : "add_ones",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [{ content: hint }, { content: `$${a} + ${b} = ${answer}$` }],
  };
}
