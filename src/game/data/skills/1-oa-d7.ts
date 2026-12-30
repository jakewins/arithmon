/**
 * Procedural problem generator for 1.OA.D.7:
 * "Understand the meaning of the equal sign, and determine if equations
 * involving addition and subtraction are true or false."
 */
import type { PerseusProblem, RadioChoice } from "../problems";

const MAX = 20;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type Kind = "number" | "sum" | "difference";

interface Side {
  text: string;
  value: number;
}

/** What is left and right of the equal sign. A form that is here twice is asked twice as often. */
const FORMS: [Kind, Kind][] = [
  ["number", "number"],
  ["number", "sum"],
  ["number", "difference"],
  ["number", "difference"],
  ["sum", "sum"],
  ["sum", "sum"],
  ["sum", "difference"],
  ["sum", "difference"],
  ["difference", "sum"],
  ["difference", "sum"],
];

function sum(a: number, b: number): Side {
  return { text: `${a} + ${b}`, value: a + b };
}

function difference(a: number, b: number): Side {
  return { text: `${a} - ${b}`, value: a - b };
}

/** A side with this value, from 2 to 19. */
function makeSide(kind: Kind, value: number): Side {
  if (kind === "number") return { text: `${value}`, value };
  if (kind === "difference") {
    const taken = randInt(1, MAX - value);
    return difference(value + taken, taken);
  }
  const first = randInt(1, value - 1);
  return sum(first, value - first);
}

/** Right sides that a child could take for equal to the left side. */
function wrongSides(left: Side, leftKind: Kind, kind: Kind): Side[] {
  const { value } = left;
  const oneOff = [value - 1, value + 1].filter((n) => n >= 2 && n < MAX);
  const wrong = [makeSide(kind, pick(oneOff))];
  if (kind === "number") return wrong;

  const sign = kind === "sum" ? sum : difference;
  // Reads "=" as "the answer comes next": 4 + 1 = 5 + 2.
  if (leftKind !== "number") {
    wrong.push(sign(value, randInt(1, kind === "sum" ? MAX - value : value)));
  }
  // Reads plus as minus or the reverse: 2 = 5 + 3, or 8 = 5 - 3.
  const other = makeSide(kind === "sum" ? "difference" : "sum", value);
  const [a, b] = other.text.match(/\d+/g)!.map(Number);
  wrong.push(sign(Math.max(a, b), Math.min(a, b)));
  return wrong.filter((side) => side.value !== value && side.value <= MAX);
}

function makeHints(left: Side, right: Side): string[] {
  const isSum = (side: Side) => side.text !== `${side.value}`;
  const toDo = isSum(left)
    ? `Work out both sides:\n$${left.text}$ and $${right.text}$.`
    : `The left side is $${left.text}$.\nThe right side is $${right.text}$.`;
  const sums = [left, right].filter(isSum).map((side) => `$${side.text} = ${side.value}$`);
  const verdict =
    left.value === right.value
      ? `Both sides are $${left.value}$.\nIt is true.`
      : `$${left.value}$ is not $${right.value}$.\nIt is false.`;
  return [
    "$=$ means both sides are the same number.",
    toDo,
    sums.length > 0 ? `${sums.join(" and ")}.\n${verdict}` : verdict,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const [leftKind, rightKind] = pick(FORMS);
  const isTrue = Math.random() < 0.5;
  const left = makeSide(leftKind, randInt(2, MAX - 1));
  const isTurnedAround = leftKind === "sum" && rightKind === "sum" && Math.random() < 0.3;
  const right = !isTrue
    ? pick(wrongSides(left, leftKind, rightKind))
    : isTurnedAround
      ? { text: left.text.split(" ").reverse().join(" "), value: left.value }
      : makeSide(rightKind, left.value);

  const equation = `${left.text} = ${right.text}`;
  const choices: RadioChoice[] = [
    { content: "True", correct: isTrue },
    { content: "False", correct: !isTrue },
  ];
  const problem = {
    id: `1-oa-d7-gen-${++counter}`,
    standard: "1.OA.D.7",
    variant: `${leftKind}_and_${rightKind}`,
    hints: makeHints(left, right).map((content) => ({ content })),
  };

  if (Math.random() < 0.3) {
    return {
      ...problem,
      question: {
        content: `**Is $${equation}$ true or false?**\n\n[[☃ answer]]`,
        widgets: { answer: { type: "dropdown", options: { placeholder: "choose", choices } } },
      },
    };
  }
  return {
    ...problem,
    question: {
      content: `**Is this true or false?**\n\n$$${equation}$$\n\n[[☃ radio 1]]`,
      widgets: { "radio 1": { type: "radio", options: { choices } } },
    },
  };
}
