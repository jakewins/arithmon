/**
 * Procedural problem generator for 1.OA.C.5:
 * "Relate counting to addition and subtraction (e.g., by counting on 2 to add 2)"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";

const MAX = 20;
/** Smaller starts are too easy for grade 1. */
const MIN_START = 5;
/** One step is too easy to come as often as the others. */
const STEPS = [1, 2, 2, 3, 3];

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeHints(start: number, steps: number, sign: 1 | -1, isOnLine: boolean): string[] {
  const said = Array.from({ length: steps }, (_, i) => start + sign * (i + 1));
  const answer = said[steps - 1];
  const wayToStart = isOnLine
    ? `Put the yellow mark on $${start}$.\nMove it $${steps}$ ${steps === 1 ? "step" : "steps"} ${sign === 1 ? "right" : "left"}.`
    : steps === 1
      ? `Do not count the $${start}$.\nSay the number that comes ${sign === 1 ? "after" : "before"} it.`
      : `Do not count the $${start}$.\nSay $${said[0]}$ first.`;
  return [
    wayToStart,
    ...(steps === 1 ? [] : [`Say $${steps}$ numbers:\n$${said.slice(0, -1).join(", ")}$, ...`]),
    `${steps === 1 ? "" : `$${said.join(", ")}$.\n`}$${start} ${sign === 1 ? "+" : "-"} ${steps} = ${answer}$.\nThe answer is $${answer}$.`,
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const isOn = Math.random() < 0.5;
  const sign = isOn ? 1 : -1;
  const steps = STEPS[randInt(0, STEPS.length - 1)];
  const start = randInt(MIN_START, isOn ? MAX - steps : MAX);
  const answer = start + sign * steps;
  const direction = isOn ? "on" : "back";

  const roll = Math.random();
  const isOnLine = roll < 0.35;
  let widget: ProblemWidget;
  if (isOnLine) {
    widget = {
      type: "number-line",
      options: { range: [0, MAX], step: 1, labelStep: 5, start, answer },
    };
  } else if (roll < 0.55) {
    // Counted the start as the first step, went the wrong way, or took a step too many.
    widget = makeRadioWidget(answer, 0, MAX, [answer - sign, start - sign * steps, answer + sign]);
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
  }
  const widgetKey = `${widget.type} 1`;
  const text = isOnLine
    ? `Count ${direction} to find $${start} ${isOn ? "+" : "-"} ${steps}$.`
    : `Start at $${start}$. Count ${direction} $${steps}$. Where are you?`;

  return {
    id: `1-oa-c5-gen-${++counter}`,
    standard: "1.OA.C.5",
    variant: isOnLine ? (isOn ? "add_fact" : "subtract_fact") : `count_${direction}`,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: makeHints(start, steps, sign, isOnLine).map((content) => ({ content })),
  };
}
