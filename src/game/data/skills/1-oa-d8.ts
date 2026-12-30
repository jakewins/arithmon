/**
 * Procedural problem generator for 1.OA.D.8:
 * "Determine the unknown whole number in an addition or subtraction
 * equation relating three whole numbers."
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { differenceMistakes, makeRadioWidget, sumMistakes } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type Unknown = "first" | "second" | "result";

/** a + b = c or a - b = c, with all numbers from 0 to 20. */
interface Numbers {
  isAddition: boolean;
  a: number;
  b: number;
  c: number;
}

function pickNumbers(isAddition: boolean): Numbers {
  const whole = randInt(2, 20);
  const part = randInt(0, whole);
  const rest = whole - part;
  return isAddition
    ? { isAddition, a: part, b: rest, c: whole }
    : { isAddition, a: whole, b: part, c: rest };
}

function likelyMistakes({ isAddition, a, b, c }: Numbers, unknown: Unknown): number[] {
  if (unknown === "result") return isAddition ? sumMistakes(a, b) : differenceMistakes(a, b);
  if (isAddition) return differenceMistakes(c, unknown === "first" ? b : a);
  return unknown === "first" ? sumMistakes(b, c) : differenceMistakes(a, c);
}

function wayToStart({ isAddition, a, b, c }: Numbers, unknown: Unknown): string {
  if (unknown === "result") return `Work out $${a} ${isAddition ? "+" : "-"} ${b}$.`;
  if (isAddition)
    return `Start at $${unknown === "first" ? b : a}$.\nHow many more to get to $${c}$?`;
  return unknown === "first"
    ? `Take away $${b}$ and $${c}$ is left.\nPut them back together: $${c} + ${b}$.`
    : `Start with $${a}$.\nOnly $${c}$ is left.\nHow many are gone?`;
}

let counter = 0;

export function generate(): PerseusProblem {
  const numbers = pickNumbers(Math.random() < 0.5);
  const unknown = pick<Unknown>(["first", "second", "result"]);
  const isLoneLeft = Math.random() < 0.5;

  const { isAddition, a, b, c } = numbers;
  const answer = { first: a, second: b, result: c }[unknown];
  const equation = (shown: Record<Unknown, number | string>) => {
    const sum = `${shown.first} ${isAddition ? "+" : "-"} ${shown.second}`;
    return isLoneLeft ? `$${shown.result} = ${sum}$` : `$${sum} = ${shown.result}$`;
  };
  const all = { first: a, second: b, result: c };

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 0, 20, likelyMistakes(numbers, unknown))
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `1-oa-d8-gen-${++counter}`,
    standard: "1.OA.D.8",
    variant: `${isAddition ? "add" : "subtract"}_missing_${unknown}_${isLoneLeft ? "lone_left" : "lone_right"}`,
    question: {
      content: `**Find the missing number:**\n\n${equation({ ...all, [unknown]: "?" })}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [
      { content: "$=$ means both sides are the same number." },
      { content: wayToStart(numbers, unknown) },
      { content: `${equation(all)}.\nThe missing number is $${answer}$.` },
    ],
  };
}
