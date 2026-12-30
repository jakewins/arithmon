/**
 * Procedural problem generator for 1.NBT.C.5:
 * "Given a two-digit number, mentally find 10 more or 10 less than
 * the number, without having to count."
 *
 * Variants:
 * - "What is 10 more than 34?" → numeric-input (44)
 * - "What is 10 less than 56?" → numeric-input (46)
 * - Radio variant
 * - Number-line variant: "Start at 47. Find 10 more." → number-line widget
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

const NL_PHRASINGS = [
  (base: number, direction: string) => `**Start at $${base}$. Find $10$ ${direction}.**`,
  (base: number, direction: string) =>
    `**Show $10$ ${direction} than $${base}$ on the number line.**`,
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let counter = 0;

export function generate(): PerseusProblem {
  const isTenMore = Math.random() < 0.5;
  // 10 more: base 10-89 (result 20-99), 10 less: base 20-99 (result 10-89)
  const base = isTenMore ? randInt(10, 89) : randInt(20, 99);
  const answer = isTenMore ? base + 10 : base - 10;
  const direction = isTenMore ? "more" : "less";
  const id = `1-nbt-c5-gen-${++counter}`;

  const roll = Math.random();
  let widget: ProblemWidget;
  let widgetKey: string;
  let phrasing: string;

  let firstHints = [
    `When you ${isTenMore ? "add" : "subtract"} 10, only the tens digit changes. The ones digit stays the same.`,
  ];

  if (roll < 0.2) {
    // Holds the start and the answer.
    const firstTen = Math.floor(Math.min(base, answer) / 10) * 10;
    firstHints = [
      `Find $${base}$ on the line.`,
      `$10$ ${direction} is one big step of ten${isTenMore ? "" : " back"}: $${base}$, $${answer}$.`,
    ];
    widget = {
      type: "number-line",
      options: { range: [firstTen, firstTen + 20], step: 1, labelStep: 5, start: base, answer },
    };
    widgetKey = "number-line 1";
    phrasing = pick(NL_PHRASINGS)(base, direction);
  } else if (roll < 0.45) {
    // Went the wrong way, changed the ones digit, or one ten off.
    const step = isTenMore ? 1 : -1;
    const mistakes = [base - 10 * step, base + step, answer - 10, answer + 10];
    widget = makeRadioWidget(answer, 10, 99, mistakes);
    widgetKey = "radio 1";
    phrasing = `**What is $10$ ${direction} than $${base}$?**`;
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
    phrasing = `**What is $10$ ${direction} than $${base}$?**`;
  }

  return {
    id,
    standard: "1.NBT.C.5",
    variant: isTenMore ? "ten_more" : "ten_less",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [
      ...firstHints.map((content) => ({ content })),
      { content: `$${base} ${isTenMore ? "+" : "-"} 10 = ${answer}$` },
    ],
  };
}
