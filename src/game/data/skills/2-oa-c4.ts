/**
 * Procedural problem generator for 2.OA.C.4:
 * "Use addition to find the total number of objects arranged in rectangular arrays with up to 5
 * rows and up to 5 columns; write an equation to express the total as a sum of equal addends."
 */
import type { ObjectShape, PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

const MAX = 5;
const SHAPES: ObjectShape[] = ["star", "gem", "ball"];
const THINGS = ["stars", "gems", "balls", "cups", "books", "chairs"];

type Content = Omit<PerseusProblem, "id" | "standard" | "hints"> & { hints: string[] };

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

/** "4 + 4 + 4" for 3 rows of 4. */
function sumOfRows(rows: number, inRow: number): string {
  return Array.from({ length: rows }, () => inRow).join(" + ");
}

/** The first hint finds the number in a row, and the last one is the worked answer. */
function totalHints(rows: number, inRow: number, first: string): string[] {
  if (rows === 1) return ["There is only one row.\nCount it.", `The answer is $${inRow}$.`];
  const counted = Array.from({ length: rows }, (_, i) => `$${(i + 1) * inRow}$`).join(", ");
  return [
    first,
    `There are $${rows}$ rows.\nAdd $${inRow}$ for each row.`,
    `${counted}.\n$${sumOfRows(rows, inRow)} = ${rows * inRow}$`,
  ];
}

function makeTotalWidget(rows: number, inRow: number): ProblemWidget {
  const total = rows * inRow;
  if (Math.random() < 0.7) {
    return { type: "numeric-input", options: { answers: [{ value: total, status: "correct" }] } };
  }
  // Rows plus columns, or one row too many or too few.
  const mistakes = [rows + inRow, total - inRow, total + inRow];
  return makeRadioWidget(total, 1, MAX * MAX, mistakes);
}

function makeContent(text: string, widget: ProblemWidget): Content["question"] {
  const key = `${widget.type} 1`;
  return { content: `**${text}**\n\n[[☃ ${key}]]`, widgets: { [key]: widget } };
}

function makePictureTotal(): Content {
  const shape = pick(SHAPES);
  // One row or one column now and then.
  const min = Math.random() < 0.2 ? 1 : 2;
  const [rows, columns] = [randInt(min, MAX), randInt(min, MAX)];
  const first = `Count one row.\nHow many ${shape}s are in it?`;
  return {
    variant: "picture_total",
    question: {
      ...makeContent(`How many ${shape}s?`, makeTotalWidget(rows, columns)),
      figure: { type: "array", shape, rows, columns },
    },
    hints: totalHints(rows, columns, first),
  };
}

function makeRowsInWords(): Content {
  const [rows, inRow, things] = [randInt(2, MAX), randInt(2, MAX), pick(THINGS)];
  const text = `There are $${rows}$ rows.\nEach row has $${inRow}$ ${things}.\nHow many ${things}?`;
  return {
    variant: "rows_in_words",
    question: makeContent(text, makeTotalWidget(rows, inRow)),
    hints: totalHints(rows, inRow, `Draw one row.\nHow many ${things} are in it?`),
  };
}

/**
 * Three sums with another total: rows plus columns, or a few rows or columns too many or too few.
 * How many are below the right total is random, so its place by size tells nothing. A sum with the
 * right total, such as that of the columns, is a fair answer too and never here.
 */
function wrongSums(rows: number, columns: number): string[] {
  const total = rows * columns;
  const sums = new Map([[rows + columns, `${rows} + ${columns}`]]);
  for (const step of [1, 2, 3]) {
    const sizes = [
      [rows - step, columns],
      [rows + step, columns],
      [rows, columns - step],
      [rows, columns + step],
    ];
    for (const [r, c] of shuffle(sizes)) {
      const isShown = r >= 2 && r <= MAX && c >= 1 && r * c <= MAX * MAX;
      if (isShown && !sums.has(r * c)) sums.set(r * c, sumOfRows(r, c));
    }
  }
  const pickSide = (isOnSide: (value: number) => boolean) =>
    [...sums].filter(([value]) => isOnSide(value)).map(([, sum]) => sum);
  const [below, above] = [pickSide((n) => n < total), pickSide((n) => n > total)];
  const countBelow = randInt(Math.max(0, 3 - above.length), Math.min(3, below.length));
  return [...below.slice(0, countBelow), ...above.slice(0, 3 - countBelow)];
}

function makePictureSum(): Content {
  const [shape, rows, columns] = [pick(SHAPES), randInt(2, MAX), randInt(2, MAX)];
  const sum = sumOfRows(rows, columns);
  const choices = shuffle([
    { content: `$${sum}$`, correct: true },
    ...wrongSums(rows, columns).map((text) => ({ content: `$${text}$`, correct: false })),
  ]);
  return {
    variant: "picture_sum",
    question: {
      ...makeContent("Which adds up the rows?", { type: "radio", options: { choices } }),
      figure: { type: "array", shape, rows, columns },
    },
    hints: [
      `Count one row.\nHow many ${shape}s are in it?`,
      `There are $${rows}$ rows.\nAdd $${columns}$ for each row.`,
      `$${rows}$ rows of $${columns}$ is\n$${sum}$.`,
    ],
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const make = roll < 0.45 ? makePictureTotal : roll < 0.75 ? makePictureSum : makeRowsInWords;
  const { hints, ...content } = make();
  return {
    id: `2-oa-c4-gen-${++counter}`,
    standard: "2.OA.C.4",
    ...content,
    hints: hints.map((hint) => ({ content: hint })),
  };
}
