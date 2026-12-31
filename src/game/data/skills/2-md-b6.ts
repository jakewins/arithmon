/**
 * Procedural problem generator for 2.MD.B.6:
 * "Represent whole numbers as lengths from 0 on a number line diagram ... and represent
 * whole-number sums and differences within 100 on a number line diagram."
 */
import type { LineScale, PerseusProblem, ProblemFigure, ProblemWidget } from "../problems";
import { count, randInt } from "./2-nbt-b7";

/** The marks are at least 8 px apart, and every answer is on one. */
const LINE_20: LineScale = { range: [0, 20], step: 1, labelStep: 5 };
const LINE_50: LineScale = { range: [0, 50], step: 5, labelStep: 10 };
const LINE_100: LineScale = { range: [0, 100], step: 5, labelStep: 10 };

interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  widget?: ProblemWidget;
  figure?: ProblemFigure;
}

function pickLine(): LineScale {
  const roll = Math.random();
  return roll < 0.3 ? LINE_20 : roll < 0.6 ? LINE_50 : LINE_100;
}

/** 90 has no room for its label on the long line, so no problem or hint has 90 or 95. */
function isHardToFind(n: number): boolean {
  return n === 90 || n === 95;
}

/** A mark from `min` to `max`. */
function pickStop({ step }: LineScale, min: number, max: number): number {
  for (;;) {
    const n = randInt(Math.ceil(min / step), Math.floor(max / step)) * step;
    if (!isHardToFind(n)) return n;
  }
}

/** A mark without a label below it. */
function pickSmallMark(line: LineScale): number {
  for (;;) {
    const n = pickStop(line, line.step, line.range[1]);
    if (n % line.labelStep !== 0) return n;
  }
}

const TELL_TO_MOVE = "Move the yellow marker.";

function tellMarks({ step }: LineScale): string {
  return `Each small mark is $${step}$.`;
}

/** Two small jumps for one: first the tens, or to the next ten on the short line. */
function splitJump({ step }: LineScale, start: number, change: number, isPlus: boolean): number[] {
  const ones = start % 10;
  const first = step > 1 ? change - (change % 10) : isPlus ? 10 - ones : ones;
  const isWhole = first === 0 || first >= change || (step === 1 && ones === 0);
  return isWhole ? [change] : [first, change - first];
}

/** 35 is one small mark after 30. */
function countMarks({ step, labelStep }: LineScale, n: number): { label: number; marks: string } {
  const marks = (n % labelStep) / step;
  return {
    label: n - (n % labelStep),
    marks: `$${marks}$ small mark${marks === 1 ? "" : "s"}`,
  };
}

function makePlace(): Task {
  const line = pickLine();
  const answer = pickSmallMark(line);
  const { label, marks } = countMarks(line, answer);
  const go = label === 0 ? `Start at $0$.\nGo ${marks}.` : `Go to $${label}$.\nThen ${marks} more.`;
  return {
    variant: "place",
    text: `Place $${answer}$ on the number line.`,
    answer,
    widget: { type: "number-line", options: { ...line, showsJump: true, answer } },
    hints: [
      `${TELL_TO_MOVE}\n${tellMarks(line)}`,
      go,
      `$${label} + ${answer - label} = ${answer}$.\nThe jump from $0$ is $${answer}$ long.`,
    ],
  };
}

/** The marker starts at the first number. */
function makeShow(isPlus: boolean): Task {
  const line = pickLine();
  const [, end] = line.range;
  const least = line.step === 1 ? 3 : 10;
  for (;;) {
    const start = pickStop(line, least, end);
    const change = pickStop(line, least, line.step === 1 ? 9 : end);
    const answer = isPlus ? start + change : start - change;
    if (answer <= 0 || answer > end) continue;
    const parts = splitJump(line, start, change, isPlus);
    const middle = isPlus ? start + parts[0] : start - parts[0];
    // No hint before the last may name the answer.
    if ([change, ...parts].includes(answer)) continue;
    if ([middle, answer].some(isHardToFind)) continue;

    const sign = isPlus ? "+" : "-";
    const toTen = line.step === 1 ? ` to get to $${middle}$` : "";
    const jumps =
      parts.length === 1
        ? [`Jump $${change}$:\n$${start} ${sign} ${change}$.`]
        : [
            `$${change}$ is $${parts.join(" + ")}$.\nFirst jump $${parts[0]}$${toTen}:\n$${start} ${sign} ${parts[0]}$.`,
            `$${start} ${sign} ${parts[0]} = ${middle}$.\nNow jump $${parts[1]}$ more:\n$${middle} ${sign} ${parts[1]}$.`,
          ];
    const [from, last] = parts.length === 1 ? [start, change] : [middle, parts[1]];
    return {
      variant: isPlus ? "show_plus" : "show_minus",
      text: `Show $${start} ${sign} ${change}$\non the number line.`,
      answer,
      widget: { type: "number-line", options: { ...line, showsJump: true, start, answer } },
      hints: [
        `${TELL_TO_MOVE}\nIt starts at $${start}$.\n${isPlus ? "Plus goes to the right" : "Minus goes to the left"}.\n${tellMarks(line)}`,
        ...jumps,
        `$${from} ${sign} ${last} = ${answer}$.\nThe answer is $${answer}$.`,
      ],
    };
  }
}

/** A jump from 0 is as long as the number where it lands. */
function makeLength(startsAtZero: boolean): Task {
  const line = pickLine();
  const [, end] = line.range;
  const least = line.step === 1 ? 3 : 10;
  for (;;) {
    const from = startsAtZero ? 0 : pickStop(line, line.step, end);
    const to = pickStop(line, from + least, end);
    const answer = to - from;
    if (to <= from || to > end || answer < least) continue;
    if (line.step === 1 && !startsAtZero && answer > 9) continue;

    const parts = splitJump(line, from, answer, true);
    const middle = from + parts[0];
    if (!startsAtZero && [from, middle].includes(answer)) continue;
    if ([middle, answer].some(isHardToFind)) continue;
    const ends = `The jump starts at $${from}$.\nIt lands at $${to}$.`;
    const hints = startsAtZero
      ? [
          `The jump starts at $0$.\n${tellMarks(line)}`,
          "The number where it lands\ntells how long it is.",
          `It lands at $${to}$.\nThe answer is $${to}$.`,
        ]
      : parts.length === 1
        ? [
            tellMarks(line),
            `${ends}\nHow far is that?`,
            `${line.step > 1 ? `That is ${count(answer / 10, 10)}:\n` : ""}$${from} + ${answer} = ${to}$.\nThe answer is $${answer}$.`,
          ]
        : [
            tellMarks(line),
            `${ends}\nFirst go to $${middle}$.`,
            `From $${from}$ to $${middle}$ is $${parts[0]}$.\nFrom $${middle}$ to $${to}$ is $${parts[1]}$.`,
            `$${parts[0]} + ${parts[1]} = ${answer}$.\nThe answer is $${answer}$.`,
          ];
    return {
      variant: startsAtZero ? "length_from_0" : "length",
      text: "How long is the jump?",
      answer,
      figure: { type: "number-line", ...line, jump: { from, to } },
      hints,
    };
  }
}

function makeLanding(): Task {
  const line = pickLine();
  const [, end] = line.range;
  for (;;) {
    const to = pickSmallMark(line);
    const from = pickStop(line, 0, end);
    if (Math.abs(to - from) < 3 * line.step) continue;
    const { label, marks } = countMarks(line, to);
    return {
      variant: "landing",
      text: "Where does the jump land?",
      answer: to,
      figure: { type: "number-line", ...line, jump: { from, to } },
      hints: [
        `Look at the arrow.\n${tellMarks(line)}`,
        // The number of marks from 0 on the short line would be the answer.
        label === 0
          ? "Start at $0$.\nCount the small marks."
          : `It lands after $${label}$.\nCount ${marks} more.`,
        `$${label} + ${to - label} = ${to}$.\nThe answer is $${to}$.`,
      ],
    };
  }
}

/** The shares add up to 1. */
const KINDS: [number, () => Task][] = [
  [0.15, makePlace],
  [0.25, () => makeShow(true)],
  [0.25, () => makeShow(false)],
  [0.1, () => makeLength(true)],
  [0.15, () => makeLength(false)],
  [0.1, makeLanding],
];

function makeTask(): Task {
  let roll = Math.random();
  const kind = KINDS.find(([share]) => (roll -= share) < 0) ?? KINDS[0];
  return kind[1]();
}

let counter = 0;

export function generate(): PerseusProblem {
  const task = makeTask();
  const { variant, text, answer, hints, figure } = task;
  const widget: ProblemWidget = task.widget ?? {
    type: "numeric-input",
    options: { answers: [{ value: answer, status: "correct" }] },
  };
  const widgetKey = `${widget.type} 1`;
  return {
    id: `2-md-b6-gen-${++counter}`,
    standard: "2.MD.B.6",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      figure,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
