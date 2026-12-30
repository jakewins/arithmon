/**
 * Procedural problem generator for K.OA.A.4:
 * "Find the number that makes 10"
 *
 * Generates problems like "? + 6 = 10" or "10 = 3 + ?"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget } from "../radio-helpers";

const PHRASINGS = [
  (known: number) => `**What number added to $${known}$ makes $10$?**`,
  (known: number) => `**$? + ${known} = 10$**`,
  (known: number) => `**$10 = ${known} + ?$**`,
  (known: number) => `**$${known} + ? = 10$**`,
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let counter = 0;

export function generate(): PerseusProblem {
  const known = Math.floor(Math.random() * 9) + 1; // 1–9
  const answer = 10 - known;
  const countOn = Array.from({ length: answer }, (_, i) => `$${known + 1 + i}$`).join(", ");
  const phrasing = pick(PHRASINGS)(known);
  const id = `k-oa-a4-gen-${++counter}`;

  const useRadio = Math.random() < 0.3;
  let widget: ProblemWidget;
  let widgetKey: string;

  if (useRadio) {
    widget = makeRadioWidget(answer, 0, 10, [known, 10, answer - 1, answer + 1]);
    widgetKey = "radio 1";
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
  }

  return {
    id,
    standard: "K.OA.A.4",
    variant: "make_ten",
    question: {
      content: `${phrasing}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [
      { content: `Start at $${known}$. Count on: ${countOn}. How many is that?` },
      {
        content: `Hold up $${known}$ ${known === 1 ? "finger" : "fingers"}. How many are still down?`,
      },
      { content: `$${known} + ${answer} = 10$. The answer is $${answer}$.` },
    ],
  };
}
