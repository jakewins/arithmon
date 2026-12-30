/**
 * Procedural problem generator for K.OA.A.5:
 * "Fluently add and subtract within 5"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { differenceMistakes, makeRadioWidget, sumMistakes } from "../radio-helpers";

const MAX = 5;
/** Few problems add or take away 0. The story allows 10%. */
const ZERO_SHARE = 0.08;

const ADDITION_PHRASINGS = [
  (a: number, b: number) => `**What is $${a} + ${b}$?**`,
  (a: number, b: number) => `**Solve: $${a} + ${b}$**`,
  (a: number, b: number) => `**$${a} + ${b} = ?$**`,
];

const SUBTRACTION_PHRASINGS = [
  (a: number, b: number) => `**What is $${a} - ${b}$?**`,
  (a: number, b: number) => `**Solve: $${a} - ${b}$**`,
  (a: number, b: number) => `**$${a} - ${b} = ?$**`,
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Even over all pairs with the same number of zeros, so that big sums are not rare. */
function pickOperands(isAddition: boolean): [number, number] {
  const hasZero = Math.random() < ZERO_SHARE;
  for (;;) {
    const [a, b] = [randInt(0, MAX), randInt(0, MAX)];
    const isInRange = isAddition ? a + b <= MAX : b <= a;
    if (isInRange && a + b > 0 && (a === 0 || b === 0) === hasZero) return [a, b];
  }
}

function additionHint(a: number, b: number, answer: number): { content: string }[] {
  if (a === 0 || b === 0) {
    return [
      { content: `Adding zero doesn't change the number.` },
      { content: `The answer is $${a} + ${b} = ${answer}$.` },
    ];
  }
  return [
    { content: `Count on your fingers: start at ${a}, then count up ${b} more.` },
    { content: `The answer is $${a} + ${b} = ${answer}$.` },
  ];
}

function subtractionHint(a: number, b: number, answer: number): { content: string }[] {
  if (b === 0) {
    return [
      { content: `Subtracting zero doesn't change the number.` },
      { content: `The answer is $${a} - ${b} = ${answer}$.` },
    ];
  }
  return [
    { content: `Start at ${a} and count back ${b}.` },
    { content: `The answer is $${a} - ${b} = ${answer}$.` },
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const isAddition = Math.random() < 0.5;
  const [a, b] = pickOperands(isAddition);
  const answer = isAddition ? a + b : a - b;
  const phrasing = pick(isAddition ? ADDITION_PHRASINGS : SUBTRACTION_PHRASINGS)(a, b);
  const hints = isAddition ? additionHint(a, b, answer) : subtractionHint(a, b, answer);
  const mistakes = isAddition ? sumMistakes(a, b) : differenceMistakes(a, b);
  const id = `k-oa-a5-gen-${++counter}`;

  const useRadio = Math.random() < 0.3;
  let widget: ProblemWidget;
  let widgetKey: string;

  if (useRadio) {
    widget = makeRadioWidget(answer, 0, MAX, mistakes);
    widgetKey = "radio 1";
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
  }

  return {
    id,
    standard: "K.OA.A.5",
    variant: isAddition ? "add" : "subtract",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints,
  };
}
