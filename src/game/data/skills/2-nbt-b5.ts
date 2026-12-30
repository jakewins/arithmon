/**
 * Procedural problem generator for 2.NBT.B.5:
 * "Fluently add and subtract within 100 using strategies based on place value, properties of
 * operations, and/or the relationship between addition and subtraction"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

type Pair = [number, number];

const MAX = 100;
const NUMBERS = Array.from({ length: MAX - 1 }, (_, i) => i + 1);
/** Two numbers with a sum up to 100, both with ones to add. */
const PAIRS = NUMBERS.flatMap((a) => NUMBERS.map((b): Pair => [a, b])).filter(
  ([a, b]) => a + b <= MAX && b % 10 > 0,
);
/** The first is what is left, the second is taken away. 1.NBT.C.4 has only a plus with one digit. */
const TAKE_ONES = PAIRS.filter(([a, b]) => a > 10 && b > 1 && b < 10);
const TAKE_TENS = PAIRS.filter(([, b]) => b > 10);
const PLUS = TAKE_TENS.filter(([a]) => a > 10 && a % 10 > 0);
/** Up to 99, or a line of the hints is too long. */
const MISSING = PLUS.filter(([a, b]) => a + b < MAX);

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

/** The ones make a new ten, so a minus must open one. */
function makesTen([a, b]: Pair): boolean {
  return (a % 10) + (b % 10) >= 10;
}

/** Half of the pairs make a ten. */
function pickPair(from: Pair[]): Pair {
  const wantsTen = Math.random() < 0.5;
  return pick(from.filter((pair) => makesTen(pair) === wantsTen));
}

function tensOf(n: number): number {
  return n - (n % 10);
}

/** `count(1, "ten")` gives "$1$ ten". */
function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  /** The likely ones. One off and ten off come after them. */
  mistakes: number[];
}

function makePlus(): Task {
  const [a, b] = pickPair(PLUS);
  const sum = a + b;
  const [tens, ones] = [tensOf(a) + tensOf(b), (a % 10) + (b % 10)];
  const newTen =
    ones === 10 ? "$10$ is $1$ ten.\n" : `$${ones}$ is $1$ ten and ${count(ones - 10, "one")}.\n`;
  return {
    variant: "plus",
    text: pick([`$${a} + ${b} = ?$`, `What is $${a} + ${b}$?`]),
    answer: sum,
    hints: [
      `Add the tens: $${tensOf(a)} + ${tensOf(b)}$.\nAdd the ones: $${a % 10} + ${b % 10}$.`,
      `$${tensOf(a)} + ${tensOf(b)} = ${tens}$.\n$${a % 10} + ${b % 10} = ${ones}$.`,
      `${ones >= 10 ? newTen : ""}$${tens} + ${ones} = ${sum}$,\nso $${a} + ${b} = ${sum}$.`,
    ],
    // The new ten forgotten.
    mistakes: ones >= 10 ? [sum - 10] : [],
  };
}

/** Takes away the tens, then the ones down to a ten, then the rest. */
function minusHints(total: number, part: number): string[] {
  const answer = total - part;
  const [tens, ones] = [tensOf(part), part % 10];
  const start = total - tens;
  const toTen = start % 10;
  const last = `so $${total} - ${part} = ${answer}$.`;
  const takeTens = [
    `Take away ${count(tens / 10, "ten")}.\nThen take away ${count(ones, "one")}.`,
    `$${total} - ${tens} = ${start}$.\nNow take away $${ones}$ more.`,
  ];

  if (toTen === 0) {
    const fromTen = [`$10 - ${ones} = ${10 - ones}$`];
    if (start > 10 && tens > 0) fromTen.push(`$${start} - ${ones} = ${answer}$`);
    const open = `$${start}$ is $${start - 10}$ and $10$.\nTake the $${ones}$ from the $10$.`;
    return [...(tens > 0 ? takeTens : [open]), `${fromTen.join(".\n")},\n${last}`];
  }
  if (toTen < ones) {
    const rest = ones - toTen;
    const down = `$${start} - ${toTen} = ${start - toTen}$.\n`;
    const end = `$${start - toTen} - ${rest} = ${answer}$,\n${last}`;
    if (tens > 0) {
      const split = `$${total} - ${tens} = ${start}$.\nNow take away $${ones}$ more:\nfirst $${toTen}$, then $${rest}$.`;
      return [takeTens[0], split, down + end];
    }
    const first = `$${total}$ is $${toTen}$ more than $${total - toTen}$.\nTake away $${toTen}$ first.`;
    return [first, `${down}Now take away $${rest}$ more.`, end];
  }
  if (tens > 0) return [...takeTens, `$${start} - ${ones} = ${answer}$,\n${last}`];
  return [
    `The tens stay the same.\nTake $${ones}$ from the $${toTen}$.`,
    `$${toTen} - ${ones} = ${toTen - ones}$,\n${last}`,
  ];
}

function makeMinus(): Task {
  const [answer, part] = pickPair(Math.random() < 0.3 ? TAKE_ONES : TAKE_TENS);
  const total = answer + part;
  const [ones, partOnes] = [total % 10, part % 10];
  return {
    variant: "minus",
    text: pick([`$${total} - ${part} = ?$`, `What is $${total} - ${part}$?`]),
    answer,
    hints: minusHints(total, part),
    // Took the smaller digit from the bigger one, or did not open a ten.
    mistakes: ones < partOnes ? [tensOf(total) - tensOf(part) + partOnes - ones, answer + 10] : [],
  };
}

/** From one number to the other: first the tens, then the ones. */
function makeMissing(): Task {
  const [answer, part] = pickPair(MISSING);
  const total = answer + part;
  const [tens, ones] = [tensOf(answer), answer % 10];
  const near = part + tens;
  const isMinus = Math.random() < 0.4;
  const [first, second] = shuffle(["?", String(part)]);
  const [text, worked] = isMinus
    ? [`${total} - ? = ${part}`, `${total} - ${answer} = ${part}`]
    : [`${first} + ${second} = ${total}`, `${part} + ${answer} = ${total}`];
  return {
    variant: isMinus ? "missing_in_minus" : "missing_in_plus",
    text: `$${text}$`,
    answer,
    hints: [
      isMinus
        ? `Think of the plus fact:\n$${part} + ? = ${total}$.`
        : `Start at $${part}$. Add tens,\nbut stay under $${total}$.`,
      `$${part} + ${tens} = ${near}$.\n$${near}$ needs $${ones}$ more to make $${total}$.`,
      `$${tens} + ${ones} = ${answer}$,\nso $${worked}$.`,
    ],
    // Added, or did not see that the ones make a ten.
    mistakes: [total + part, ...(makesTen([answer, part]) ? [answer + 10] : [])],
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const makeTask = roll < 0.4 ? makePlus : roll < 0.75 ? makeMinus : makeMissing;
  const { variant, text, answer, hints, mistakes } = makeTask();

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const near = shuffle([answer - 10, answer + 10, answer - 1, answer + 1]);
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, MAX, [...mistakes, ...near])
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-nbt-b5-gen-${++counter}`,
    standard: "2.NBT.B.5",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
