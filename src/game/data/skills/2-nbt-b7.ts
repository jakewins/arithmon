/**
 * Procedural problem generator for the easier part of 2.NBT.B.7:
 * "Add and subtract within 1000, using ... strategies based on place value". No problem here has a
 * new ten or hundred, or one to take apart. Those are a skill of their own.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

const WHOLE_SHARE = 0.3;
export const UNIT_NAMES = { 100: "hundred", 10: "ten", 1: "one" };
export type Unit = keyof typeof UNIT_NAMES;
const UNITS: Unit[] = [100, 10, 1];

/** `a + b` or `a - b`. */
export interface Task {
  a: number;
  b: number;
  isPlus: boolean;
}

/** One place of `b`, added to or taken from the number reached so far. */
export interface Step {
  start: number;
  digit: number;
  unit: Unit;
  isPlus: boolean;
}

/** What the hints say about one step. */
export interface Work {
  ask: string;
  /** Hints of their own, between the question and the result. */
  between: string[];
  result: string;
}

export function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function digitOf(n: number, unit: Unit): number {
  return Math.floor(n / unit) % 10;
}

/** `count(1, 10)` gives "$1$ ten". */
export function count(n: number, unit: Unit): string {
  return `$${n}$ ${UNIT_NAMES[unit]}${n === 1 ? "" : "s"}`;
}

export function resultOf({ a, b, isPlus }: Task): number {
  return isPlus ? a + b : a - b;
}

/** 200, 80 and 5 for 285. */
function partsOf(n: number): number[] {
  return UNITS.map((unit) => digitOf(n, unit) * unit).filter(Boolean);
}

/** A second number of 1, 2 or 3 digits, but not 1, 10 or 100. */
export function pickSecond(digits: number): number {
  for (;;) {
    const b = randInt(10 ** (digits - 1), 10 ** digits - 1);
    if (!Object.keys(UNIT_NAMES).includes(String(b))) return b;
  }
}

/** The answer is 20 to 999, and no hint names it before the last: 15 tens, or a part of `b`. */
export function isInRange(task: Task): boolean {
  const answer = resultOf(task);
  return answer >= 20 && answer <= 999 && ![task.b, ...partsOf(task.b)].includes(answer);
}

/** "$568 - 200$", with the result if `end` is given. */
export function toSum({ isPlus }: Step, start: number, change: number, end?: number): string {
  return `$${start} ${isPlus ? "+" : "-"} ${change}${end === undefined ? "" : ` = ${end}`}$`;
}

export function endOf({ start, digit, unit, isPlus }: Step): number {
  return start + (isPlus ? 1 : -1) * digit * unit;
}

export function workOutEasyStep(step: Step): Work {
  const { start, digit, unit } = step;
  return {
    ask: `:\n${toSum(step, start, digit * unit)}.`,
    between: [],
    result: `${toSum(step, start, digit * unit, endOf(step))}.`,
  };
}

/** From left to right: the hundreds of `b`, then its tens, then its ones. */
export function makeHints({ a, b, isPlus }: Task, workOut: (step: Step) => Work): string[] {
  const places = UNITS.filter((unit) => digitOf(b, unit) > 0);
  const verb = isPlus ? "add" : "take away";
  const hints: string[] = [];
  let start = a;
  let known = `$${b}$ is $${partsOf(b).join(" + ")}$.\n`;
  if (places.length === 1) known = "";

  for (const [i, unit] of places.entries()) {
    const step: Step = { start, digit: digitOf(b, unit), unit, isPlus };
    const { ask, between, result } = workOut(step);
    const lead =
      places.length > 1 ? `${i === 0 ? "First" : "Now"} ${verb}` : isPlus ? "Add" : "Take away";
    hints.push(`${known}${lead} ${count(step.digit, unit)}${ask}`, ...between);
    known = `${result}\n`;
    start = endOf(step);
  }
  return [...hints, `${known}The answer is $${start}$.`];
}

/** For a second number with only hundreds, tens or ones, such as `400 + 300`. */
function makeHintsForOnePlace({ a, b, isPlus }: Task, unit: Unit): string[] {
  const [from, change] = [digitOf(a, unit), digitOf(b, unit)];
  const left = isPlus ? from + change : from - change;
  const name = `${UNIT_NAMES[unit]}s`;
  const step: Step = { start: a, digit: change, unit, isPlus };
  return [
    `Only the ${name} change:\n${count(from, unit)} ${isPlus ? `and $${change}$ more` : `take away $${change}$`}.`,
    `${left ? `That is ${count(left, unit)}` : `No ${name} are left`}.\n` +
      `${toSum(step, a, b, resultOf({ a, b, isPlus }))}.\n` +
      `The answer is $${resultOf({ a, b, isPlus })}$.`,
  ];
}

/** The second number lined up at the wrong end: 346 + 23 = 576. */
export function lineUpWrong({ a, b, isPlus }: Task): number[] {
  return b < 100 ? [resultOf({ a, b: b * 10, isPlus })] : [];
}

let counter = 0;

/** `mistakes` are the likely ones. A digit that is one off comes after them. */
export function toProblem(
  standard: string,
  variant: string,
  task: Task,
  hints: string[],
  mistakes: number[],
): PerseusProblem {
  const answer = resultOf(task);
  const sum = `${task.a} ${task.isPlus ? "+" : "-"} ${task.b}`;
  const text = Math.random() < 0.5 ? `$${sum} = ?$` : `What is $${sum}$?`;

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const near = shuffle([answer - 100, answer + 100, answer - 10, answer + 10]);
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, 999, [...mistakes, ...near])
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-nbt-b7-gen-${++counter}`,
    standard,
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}

function isEasy(task: Task): boolean {
  const { a, b, isPlus } = task;
  const fits = UNITS.every((unit) => {
    const [from, change] = [digitOf(a, unit), digitOf(b, unit)];
    return isPlus ? from + change < 10 : from >= change;
  });
  return fits && isInRange(task);
}

function pickTask(isPlus: boolean, isWhole: boolean): Task {
  for (;;) {
    const [a, b] = isWhole
      ? Math.random() < 0.4
        ? [randInt(1, 9) * 100, randInt(2, 9) * 100]
        : [randInt(11, 99) * 10, randInt(2, 99) * 10]
      : [randInt(101, 999), pickSecond(Math.random() < 0.25 ? 1 : randInt(2, 3))];
    const task = { a, b, isPlus };
    const hasOnes = a % 10 > 0 || b % 10 > 0;
    if (b !== 100 && hasOnes !== isWhole && isEasy(task)) return task;
  }
}

export function generate(): PerseusProblem {
  const isWhole = Math.random() < WHOLE_SHARE;
  const isPlus = Math.random() < 0.5;
  const task = pickTask(isPlus, isWhole);
  const places = UNITS.filter((unit) => digitOf(task.b, unit) > 0);
  const hints =
    places.length === 1 ? makeHintsForOnePlace(task, places[0]) : makeHints(task, workOutEasyStep);
  return toProblem(
    "2.NBT.B.7",
    `${isWhole ? "whole_" : ""}${isPlus ? "plus" : "minus"}`,
    task,
    hints,
    shuffle([...lineUpWrong(task), resultOf({ ...task, isPlus: !isPlus })]),
  );
}
