/**
 * Procedural problem generator for 1.OA.A.1:
 * "Use addition and subtraction within 20 to solve word problems."
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";
import { makeWordProblem, SITUATIONS, type Situation } from "../word-problems";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

const RESULT_UNKNOWN: Situation[] = ["add_to_result", "take_from_result", "put_together_total"];
/** The result is the unknown a little more often: 3 times for every 2 of another situation. */
const DECK = [...SITUATIONS, ...SITUATIONS, ...RESULT_UNKNOWN];

let counter = 0;

export function generate(): PerseusProblem {
  const situation = DECK[randInt(0, DECK.length - 1)];
  const whole = randInt(3, 20);
  // "Some" and "the rest" are 2 or more things.
  const isSecondHidden = /_(change|part)$/.test(situation);
  const b = randInt(isSecondHidden ? 2 : 1, whole - (situation === "add_to_start" ? 2 : 1));
  const { text, answer, hints, mistakes } = makeWordProblem(situation, whole - b, b);

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, 20, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `1-oa-a1-gen-${++counter}`,
    standard: "1.OA.A.1",
    variant: situation,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
