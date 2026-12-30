/**
 * Procedural problem generator for 1.OA.A.2:
 * "Solve word problems that call for addition of three whole numbers whose sum is less than or
 * equal to 20"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";
import { makeThreeNumberProblem, THREE_NUMBER_SITUATIONS } from "../word-problems";

const MIN_TOTAL = 6;
const MAX_TOTAL = 20;
const TEN_SHARE = 1 / 3;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Even over all ways to split a total. The first and the last are 2 or more: some stories need it. */
function pickNumbers(): [number, number, number] {
  const wantsTen = Math.random() < TEN_SHARE;
  for (;;) {
    const total = randInt(MIN_TOTAL, MAX_TOTAL);
    const [cut, otherCut] = [randInt(2, total - 2), randInt(2, total - 2)];
    if (cut === otherCut) continue;
    const a = Math.min(cut, otherCut);
    const b = Math.abs(cut - otherCut);
    const c = total - a - b;
    const hasTen = [a + b, b + c, a + c].includes(10);
    if (hasTen === wantsTen) return [a, b, c];
  }
}

let counter = 0;

export function generate(): PerseusProblem {
  const situation = THREE_NUMBER_SITUATIONS[randInt(0, THREE_NUMBER_SITUATIONS.length - 1)];
  const { text, answer, hints, mistakes } = makeThreeNumberProblem(situation, pickNumbers());

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, MAX_TOTAL, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `1-oa-a2-gen-${++counter}`,
    standard: "1.OA.A.2",
    variant: situation,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
