/**
 * Procedural problem generator for 2.OA.C.3:
 * "Determine whether a group of objects (up to 20) has an odd or even number of members; write an
 * equation to express an even number as a sum of two equal addends."
 */
import type { ObjectShape, PerseusProblem, RadioChoice } from "../problems";
import { shuffle } from "../radio-helpers";

const MAX = 20;
const SHAPES: ObjectShape[] = ["star", "gem", "ball"];

type Sum = [number, number];
type Content = Omit<PerseusProblem, "id" | "standard" | "hints"> & { hints: string[] };

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

/** "7 makes 3 pairs with 1 left over." */
function pairsHint(n: number): string {
  const verdict = `$${n}$ is ${n % 2 === 0 ? "even" : "odd"}.`;
  if (n === 1) return `$1$ cannot make a pair.\n${verdict}`;
  const pairs = Math.floor(n / 2);
  const makes = `$${n}$ makes $${pairs}$ ${pairs === 1 ? "pair" : "pairs"}`;
  return `${makes}\nwith ${n % 2 === 0 ? "none" : "$1$"} left over.\n${verdict}`;
}

function makeOddOrEven(n: number, text: string): Content["question"] {
  const choices: RadioChoice[] = [
    { content: "Odd", correct: n % 2 === 1 },
    { content: "Even", correct: n % 2 === 0 },
  ];
  return {
    content: `**${text}**\n\n[[☃ radio 1]]`,
    widgets: { "radio 1": { type: "radio", options: { choices } } },
  };
}

function makePicture(): Content {
  const count = randInt(1, MAX);
  const shape = pick(SHAPES);
  const text = `Is the number of ${shape}s\nodd or even?`;
  return {
    variant: "picture",
    question: { ...makeOddOrEven(count, text), figure: { type: "objects", shape, count } },
    hints: [
      `Put the ${shape}s in pairs.\nIs one left over?`,
      "One left over: odd.\nNone left over: even.",
      pairsHint(count),
    ],
  };
}

function makeNumber(): Content {
  const n = randInt(1, MAX);
  return {
    variant: "number",
    question: makeOddOrEven(n, `Is $${n}$ odd or even?`),
    hints: [
      `Count by twos: $2$, $4$, $6$...\nDo you say $${n}$?`,
      "If you say it, it is even.\nIf not, it is odd.",
      pairsHint(n),
    ],
  };
}

function makeTwice(): Content {
  const half = randInt(1, MAX / 2);
  const total = 2 * half;
  return {
    variant: "same_number_twice",
    question: {
      content: `**Use the same number twice:\n$${total} = ? + ?$**\n\n[[☃ numeric-input 1]]`,
      widgets: {
        "numeric-input 1": {
          type: "numeric-input",
          options: { answers: [{ value: half, status: "correct" }] },
        },
      },
    },
    hints: [
      `Make two equal groups\nfrom $${total}$.`,
      `How many are in each group?\nWhich double makes $${total}$?`,
      `$${total} = ${half} + ${half}$`,
    ],
  };
}

function makeEqualGroups(): Content {
  const half = randInt(1, MAX / 2);
  const total = 2 * half;
  const turn = ([a, b]: Sum): Sum => (Math.random() < 0.5 ? [a, b] : [b, a]);
  const unequal = [1, 2]
    .filter((step) => step <= half)
    .map((step) => turn([half - step, half + step]));
  const otherTotal = shuffle([half - 1, half + 1, half - 2, half + 2])
    .filter((n) => n > 0 && 2 * n <= MAX)
    .map((n): Sum => [n, n]);
  const unequalCount = Math.min(randInt(1, 2), unequal.length);
  const wrong = [...unequal.slice(0, unequalCount), ...otherTotal].slice(0, 3);
  const choices = shuffle([
    { content: `$${half} + ${half}$`, correct: true },
    ...wrong.map(([a, b]) => ({ content: `$${a} + ${b}$`, correct: false })),
  ]);
  return {
    variant: "equal_groups",
    question: {
      content: `**Which shows $${total}$ as\ntwo equal groups?**\n\n[[☃ radio 1]]`,
      widgets: { "radio 1": { type: "radio", options: { choices } } },
    },
    hints: [
      "Equal groups have\nthe same number in each.",
      `Both groups together\nmust make $${total}$.`,
      `$${half} + ${half} = ${total}$`,
    ],
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const make =
    roll < 0.4 ? makePicture : roll < 0.65 ? makeNumber : roll < 0.85 ? makeTwice : makeEqualGroups;
  const { hints, ...content } = make();
  return {
    id: `2-oa-c3-gen-${++counter}`,
    standard: "2.OA.C.3",
    ...content,
    hints: hints.map((hint) => ({ content: hint })),
  };
}
