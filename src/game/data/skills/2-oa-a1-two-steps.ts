/**
 * Procedural problem generator for the stories of 2.OA.A.1 with two steps. A skill of its own,
 * because the first story within 100 should have one step.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";
import {
  isAboutTwo,
  makeTwoStepProblem,
  pickCastOfMany,
  TWO_STEP_SITUATIONS,
  valueOfStep,
  type Step,
  type TwoStepSituation,
} from "../word-problems";
import { minusSteps, plusSteps } from "./2-oa-a1";

const MAX = 100;
/** The first number is at least this. */
const MIN_START = 21;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** One of the two changes is easy: a few ones, or only tens. */
function pickNumbers(situation: TwoStepSituation): [number, number, number] {
  const easy = () => (Math.random() < 0.5 ? randInt(2, 9) : 10 * randInt(1, 3));
  for (;;) {
    const changes = shuffle([easy(), randInt(11, 40)]);
    // Two children have about the same number twice, so that number is under 50.
    const [b, c] = isAboutTwo(situation) ? [easy(), 0] : changes;
    const start = randInt(MIN_START, isAboutTwo(situation) ? 48 : 80);
    const [first, second] = makeTwoStepProblem(
      situation,
      [start, b, c],
      pickCastOfMany(situation),
    ).steps;
    const [between, answer] = [first, second].map(valueOfStep);
    // Without b = c, or the second step would undo the first.
    const isInRange = Math.min(between, answer) >= 2 && Math.max(between, answer) <= MAX;
    if (b !== c && isInRange) return [start, b, c];
  }
}

function solveStep({ a, b, isPlus }: Step): [string, string] {
  return isPlus ? plusSteps(a, b) : minusSteps(a, b);
}

function toSum({ lead, a, b, isPlus }: Step): string {
  return `${lead.replace(/\d+/, "$$$&$$")}\n$${a} ${isPlus ? "+" : "-"} ${b}$.`;
}

/** Always offers the value after the first step, for a player who stops there. */
function makeChoices(answer: number, between: number, mistakes: number[]): ProblemWidget {
  for (;;) {
    const widget = makeRadioWidget(answer, 1, MAX, mistakes);
    if (widget.options.choices.some(({ content }) => content === String(between))) return widget;
  }
}

let counter = 0;

export function generate(): PerseusProblem {
  const situation = TWO_STEP_SITUATIONS[randInt(0, TWO_STEP_SITUATIONS.length - 1)];
  const numbers = pickNumbers(situation);
  const { text, steps } = makeTwoStepProblem(situation, numbers, pickCastOfMany(situation));
  const [first, second] = steps;
  const [between, answer] = steps.map(valueOfStep);
  const [firstWay, firstWorked] = solveStep(first);
  const [secondWay, secondWorked] = solveStep(second);
  const wrongSign = valueOfStep({ ...second, isPlus: !second.isPlus });
  const wrongStart = valueOfStep({ ...first, isPlus: !first.isPlus });
  const mistakes = [
    between,
    ...shuffle([wrongSign, valueOfStep({ ...second, a: wrongStart })]),
    ...shuffle([answer - 10, answer + 10]),
  ];

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeChoices(answer, between, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-oa-a1-two-steps-gen-${++counter}`,
    standard: "2.OA.A.1-two-steps",
    variant: situation,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [
      `There are two steps.\n${toSum(first)}`,
      firstWay,
      `${firstWorked}\n${toSum(second)}`,
      secondWay,
      `${secondWorked}\nThe answer is $${answer}$.`,
    ].map((content) => ({ content })),
  };
}
