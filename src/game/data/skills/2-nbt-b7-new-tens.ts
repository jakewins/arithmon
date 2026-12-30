/**
 * Procedural problem generator for the harder part of 2.NBT.B.7: "sometimes it is necessary to
 * compose or decompose tens or hundreds". A skill of its own, after `2-nbt-b7.ts`.
 */
import type { PerseusProblem } from "../problems";
import { shuffle } from "../radio-helpers";
import {
  count,
  digitOf,
  endOf,
  isInRange,
  lineUpWrong,
  makeHints,
  pickSecond,
  randInt,
  resultOf,
  toProblem,
  toSum,
  workOutEasyStep,
  type Step,
  type Task,
  type Work,
} from "./2-nbt-b7";

/** A new ten or hundred, or one to take apart. "Hardest" is both, or a minus with no tens. */
type Kind = "ten" | "hundred" | "hardest";
const HARDEST_SHARE = 0.1;

/** Null if the problem has none, or is left out. */
function kindOf({ a, b, isPlus }: Task): Kind | null {
  const [tens, otherTens] = [digitOf(a, 10), digitOf(b, 10)];
  const [ones, otherOnes] = [digitOf(a, 1), digitOf(b, 1)];
  const hasTen = isPlus ? ones + otherOnes >= 10 : ones < otherOnes;
  const carried = hasTen ? 1 : 0;
  const hasHundred = isPlus ? tens + otherTens + carried >= 10 : tens - carried < otherTens;
  if (!hasTen && !hasHundred) return null;
  // The ones would take a hundred apart, as in 403 - 105. That needs one more kind of step.
  if (!isPlus && hasTen && tens === otherTens) return null;
  if ((hasTen && hasHundred) || (!isPlus && tens === 0)) return "hardest";
  return hasTen ? "ten" : "hundred";
}

function pickTask(isPlus: boolean, kind: Kind): Task {
  // Half of the hardest minus problems have a 0 in the middle.
  const wantsZero = Math.random() < 0.5;
  for (;;) {
    const digits = kind === "ten" && Math.random() < 0.2 ? 1 : randInt(2, 3);
    const task = { a: randInt(101, 999), b: pickSecond(digits), isPlus };
    if (kindOf(task) !== kind || !isInRange(task)) continue;
    if (isPlus || kind !== "hardest" || (digitOf(task.a, 10) === 0) === wantsZero) return task;
  }
}

/** The new hundred, in the words of 2.NBT.B.8. */
function makeHundred(tens: number, more: number): string[] {
  const rest = tens + more - 10;
  return [
    `${count(tens, 10)} and $${more}$ more\nis $${tens + more}$ tens.`,
    rest === 0
      ? "That is a new hundred,\nand no tens are left."
      : `That is a new hundred\nand ${count(rest, 10)}.`,
  ];
}

/** "Then $1$ ten is left." */
function tellLeft(n: number, unit: 10 | 1): string {
  return `Then ${count(n, unit)} ${n === 1 ? "is" : "are"} left.`;
}

/** Takes a hundred apart, in the words of 2.NBT.B.8. */
function openHundred(tens: number, away: number): string[] {
  const few = tens === 0 ? "are no tens" : `${tens === 1 ? "is" : "are"} only ${count(tens, 10)}`;
  const all = tens === 0 ? "" : `$10$ tens and $${tens}$ more\nis $${10 + tens}$ tens.\n`;
  return [
    `There ${few}.\nTake a hundred apart:\nit is $10$ tens.`,
    `${all}Take ${count(away, 10)} away.\n${tellLeft(10 + tens - away, 10)}`,
  ];
}

function workOutOnes(step: Step): Work {
  const { start, digit, isPlus } = step;
  const ones = digitOf(start, 1);
  const easy = workOutEasyStep(step);
  if (isPlus && ones + digit === 10) {
    const newTen = `${count(ones, 1)} and $${digit}$ more\nmake a new ten.`;
    const tens = digitOf(start, 10);
    return { ...easy, between: [newTen, ...(tens === 9 ? makeHundred(tens, 1) : [])] };
  }
  if (!isPlus && ones === 0) {
    const open = "There are no ones.\nTake a ten apart:\nit is $10$ ones.";
    const take = `Take ${count(digit, 1)} away.\n${tellLeft(10 - digit, 1)}`;
    return { ...easy, between: [open, take] };
  }
  const first = isPlus ? 10 - ones : ones;
  if (digit <= first) return easy;

  const rest = digit - first;
  const near = isPlus ? start + first : start - first;
  const way = isPlus ? "make" : "get to";
  return {
    ask: `:\nfirst $${first}$ to ${way} $${near}$,\nthen $${rest}$ more.`,
    between: [],
    result: `${toSum(step, start, first, near)}.\n${toSum(step, near, rest, endOf(step))}.`,
  };
}

function workOut(step: Step): Work {
  const { start, digit, unit, isPlus } = step;
  if (unit === 1) return workOutOnes(step);
  const easy = workOutEasyStep(step);
  if (unit === 100) return easy;
  const tens = digitOf(start, 10);
  if (isPlus) return tens + digit < 10 ? easy : { ...easy, between: makeHundred(tens, digit) };
  return tens >= digit ? easy : { ...easy, between: openHundred(tens, digit) };
}

/** Each digit on its own, the smaller from the bigger: 571 - 225 = 354. */
function takeSmallerDigits({ a, b }: Task): number {
  const digits = ([100, 10, 1] as const).map(
    (unit) => Math.abs(digitOf(a, unit) - digitOf(b, unit)) * unit,
  );
  return digits.reduce((sum, value) => sum + value, 0);
}

/** The new ten or hundred forgotten, or the one that was taken apart still counted. */
function mistakesFor(task: Task): number[] {
  const { a, b, isPlus } = task;
  const answer = resultOf(task);
  const hasTen = isPlus ? (a % 10) + (b % 10) >= 10 : a % 10 < b % 10;
  const hasHundred = isPlus ? (a % 100) + (b % 100) >= 100 : a % 100 < b % 100;
  const sign = isPlus ? -1 : 1;
  const forgotten = [...(hasTen ? [10] : []), ...(hasHundred ? [100] : [])];
  return [
    ...shuffle([
      ...forgotten.map((size) => answer + sign * size),
      ...(isPlus ? [] : [takeSmallerDigits(task)]),
    ]),
    ...lineUpWrong(task),
  ];
}

export function generate(): PerseusProblem {
  const isPlus = Math.random() < 0.5;
  const roll = Math.random();
  const kind: Kind =
    roll < HARDEST_SHARE ? "hardest" : roll < (1 + HARDEST_SHARE) / 2 ? "ten" : "hundred";
  const task = pickTask(isPlus, kind);
  return toProblem(
    "2.NBT.B.7-new-tens",
    `${isPlus ? "plus" : "minus"}_${kind}`,
    task,
    makeHints(task, workOut),
    mistakesFor(task),
  );
}
