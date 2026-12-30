/**
 * Procedural problem generator for 1.OA.C.6:
 * "Add and subtract within 20"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { differenceMistakes, makeRadioWidget, sumMistakes } from "../radio-helpers";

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

const NL_ADDITION_PHRASINGS = [
  (a: number, b: number) => `**Show $${a} + ${b}$ on the number line.**`,
  (a: number, b: number) => `**Find $${a} + ${b}$ on the number line.**`,
];

const NL_SUBTRACTION_PHRASINGS = [
  (a: number, b: number) => `**Show $${a} - ${b}$ on the number line.**`,
  (a: number, b: number) => `**Find $${a} - ${b}$ on the number line.**`,
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function generateAddition(): { a: number; b: number; answer: number } {
  const a = randInt(1, 19);
  const b = randInt(0, 20 - a);
  return { a, b, answer: a + b };
}

function generateSubtraction(): { a: number; b: number; answer: number } {
  const a = randInt(2, 20);
  const b = randInt(1, a);
  return { a, b, answer: a - b };
}

function additionHints(a: number, b: number): string[] {
  const [sum, bigger, smaller] = [a + b, Math.max(a, b), Math.min(a, b)];
  if (smaller === 0) {
    return [
      "Adding zero doesn't change the number.",
      `$${a} + ${b} = ${sum}$.\nThe answer is $${sum}$.`,
    ];
  }
  if (sum > 10 && bigger < 10) {
    const toTen = 10 - bigger;
    const rest = smaller - toTen;
    return [
      `$${bigger}$ needs $${toTen}$ more to make $10$.`,
      `$${bigger} + ${toTen} = 10$.\nYou still have $${rest}$ of the $${smaller}$ to add.`,
      `$10 + ${rest} = ${sum}$, so $${a} + ${b} = ${sum}$.`,
    ];
  }
  return [
    a === b ? `Start at $${a}$.` : `Start at the bigger number: $${bigger}$.`,
    `Count up $${smaller}$ more from $${bigger}$.`,
    `$${a} + ${b} = ${sum}$.\nThe answer is $${sum}$.`,
  ];
}

function subtractionHints(a: number, b: number): string[] {
  const answer = a - b;
  if (answer === 0) {
    return [`Take away all $${a}$. What is left?`, `$${a} - ${b} = 0$.\nNothing is left.`];
  }
  if (a > 10 && answer < 10) {
    const toTen = a - 10;
    const rest = b - toTen;
    return [
      `$${a}$ is $${toTen}$ more than $10$.\nTake away $${toTen}$ first.`,
      `$${a} - ${toTen} = 10$.\nYou still have $${rest}$ of the $${b}$ to take away.`,
      `$10 - ${rest} = ${answer}$, so $${a} - ${b} = ${answer}$.`,
    ];
  }
  if (b > answer) {
    return [
      `Think of the plus fact: $${b} + ? = ${a}$.`,
      `$${b} + ${answer} = ${a}$, so $${a} - ${b} = ${answer}$.`,
    ];
  }
  return [
    `Start at $${a}$.\nCount back $${b}$.`,
    `$${a} - ${b} = ${answer}$.\nThe answer is $${answer}$.`,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const isAddition = Math.random() < 0.5;
  const roll = Math.random();
  const isNumberLine = roll < 0.2;
  const pickNumbers = isAddition ? generateAddition : generateSubtraction;
  let { a, b, answer } = pickNumbers();
  // The marker starts at 0.
  while (isNumberLine && answer === 0) ({ a, b, answer } = pickNumbers());
  const hints = isAddition ? additionHints(a, b) : subtractionHints(a, b);
  const mistakes = isAddition ? sumMistakes(a, b) : differenceMistakes(a, b);
  const id = `1-oa-c6-gen-${++counter}`;

  let widget: ProblemWidget;
  let widgetKey: string;
  let phrasing: string;

  if (isNumberLine) {
    widget = {
      type: "number-line",
      options: { range: [0, 20], step: 1, labelStep: 5, answer },
    };
    widgetKey = "number-line 1";
    phrasing = pick(isAddition ? NL_ADDITION_PHRASINGS : NL_SUBTRACTION_PHRASINGS)(a, b);
  } else if (roll < 0.45) {
    widget = makeRadioWidget(answer, 0, 20, mistakes);
    widgetKey = "radio 1";
    phrasing = pick(isAddition ? ADDITION_PHRASINGS : SUBTRACTION_PHRASINGS)(a, b);
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
    phrasing = pick(isAddition ? ADDITION_PHRASINGS : SUBTRACTION_PHRASINGS)(a, b);
  }

  return {
    id,
    standard: "1.OA.C.6",
    variant: isAddition ? "add" : "subtract",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
