/**
 * Procedural problem generator for 2.NBT.A.4:
 * "Compare two three-digit numbers based on meanings of the hundreds, tens, and ones digits, using
 * >, =, and < symbols to record the results of comparisons"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { shuffle } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Two different digits, the smaller one first. */
function twoDigits(min: number): [number, number] {
  const a = randInt(min, 9);
  const b = randInt(min, 8);
  return a > b ? [b, a] : [a, b + 1];
}

type Pair = [smaller: number, bigger: number];

/** The later digits are random. So the smaller number often has the bigger ones: 899 and 901. */
function pickHundreds(): Pair {
  const [low, high] = twoDigits(1);
  return [low * 100 + randInt(0, 99), high * 100 + randInt(0, 99)];
}

function pickTens(): Pair {
  const hundreds = randInt(1, 9) * 100;
  const [low, high] = twoDigits(0);
  return [hundreds + low * 10 + randInt(0, 9), hundreds + high * 10 + randInt(0, 9)];
}

function pickOnes(): Pair {
  const start = randInt(10, 99) * 10;
  const [low, high] = twoDigits(0);
  return [start + low, start + high];
}

/** 428 and 482, or 284 and 842. */
function pickSameDigits(): Pair {
  for (;;) {
    const digits = [randInt(1, 9), randInt(0, 9), randInt(0, 9)];
    const [h, t, o] = digits;
    const other = Math.random() < 0.5 ? [h, o, t] : shuffle([...digits]);
    const [a, b] = [digits, other].map((d) => Number(d.join("")));
    if (a !== b && b >= 100) return a < b ? [a, b] : [b, a];
  }
}

function pickEqual(): Pair {
  const n = randInt(100, 999);
  return [n, n];
}

const KINDS = [
  { variant: "hundreds_differ", share: 0.28, pickPair: pickHundreds },
  { variant: "tens_differ", share: 0.24, pickPair: pickTens },
  { variant: "ones_differ", share: 0.16, pickPair: pickOnes },
  { variant: "same_digits", share: 0.16, pickPair: pickSameDigits },
  { variant: "equal", share: 0.16, pickPair: pickEqual },
];

function pickKind() {
  let roll = Math.random();
  return KINDS.find(({ share }) => (roll -= share) < 0) ?? KINDS[0];
}

const PLACES = ["hundred", "ten", "one"];

function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

/** Goes from the hundreds to the first place that differs. */
function placeHints(left: number, right: number): string[] {
  const [a, b] = [left, right].map((n) => [...String(n)].map(Number));
  const place = a.findIndex((digit, i) => digit !== b[i]);
  const first = `Look at the hundreds first:\n$${a[0]}$ and $${b[0]}$.`;
  if (place === 0) return [first];
  const same = `Both have ${count(a[0], "hundred")}.\nLook at the tens:\n$${a[1]}$ and $${b[1]}$.`;
  if (place === 1) return [first, same];
  return [first, same, `The tens are the same too.\nLook at the ones:\n$${a[2]}$ and $${b[2]}$.`];
}

/** "8 tens is more than 2 tens." */
function reason(left: number, right: number): string {
  const [a, b] = [left, right].map((n) => [...String(n)].map(Number));
  const place = a.findIndex((digit, i) => digit !== b[i]);
  const words = a[place] > b[place] ? "is more than" : "is less than";
  return `${count(a[place], PLACES[place])} ${words}\n${count(b[place], PLACES[place])}.`;
}

/** The question without its widget, and all that depends on it. */
interface Task {
  text: string;
  hints: string[];
  widget: ProblemWidget;
}

function makeSigns(left: number, right: number): Task {
  const answer = left === right ? "=" : left > right ? ">" : "<";
  const last = left === right ? "Hundreds, tens and ones\nare all the same." : reason(left, right);
  return {
    text: `Compare: $${left}$ ? $${right}$`,
    hints: [
      ...placeHints(left, right),
      "The open side of $>$ or $<$\ngoes to the bigger number.\nThe same? Then it is $=$.",
      `${last}\n$${left} ${answer} ${right}$`,
    ],
    widget: {
      type: "comparison",
      options: { left: String(left), right: String(right), answer },
    },
  };
}

function makeWhich(left: number, right: number): Task {
  const isGreater = Math.random() < 0.5;
  const answer = isGreater ? Math.max(left, right) : Math.min(left, right);
  return {
    text: `Which is ${isGreater ? "greater" : "less"},\n$${left}$ or $${right}$?`,
    hints: [
      `${isGreater ? "Greater means more." : "Less means not as many."}`,
      ...placeHints(left, right),
      `${reason(left, right)}\nThe answer is $${answer}$.`,
    ],
    widget: {
      type: "radio",
      options: {
        choices: [left, right].map((n) => ({ content: String(n), correct: n === answer })),
      },
    },
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const { variant, pickPair } = pickKind();
  const [left, right] = shuffle([...pickPair()]);
  const canAskWhich = left !== right && Math.random() < 0.3;
  const { text, hints, widget } = (canAskWhich ? makeWhich : makeSigns)(left, right);
  const widgetKey = `${widget.type} 1`;

  return {
    id: `2-nbt-a4-gen-${++counter}`,
    standard: "2.NBT.A.4",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
