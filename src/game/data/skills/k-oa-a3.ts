/**
 * Procedural problem generator for K.OA.A.3:
 * "Decompose numbers less than or equal to 10 into pairs"
 *
 * Multiple-choice only for now: "Which pair makes N?"
 */
import type { PerseusProblem } from "../problems";
import { pickWrongAnswers, shuffle } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pickPair(total: number): string {
  const first = randInt(1, total - 1);
  return `${first} + ${total - first}`;
}

let counter = 0;

export function generate(): PerseusProblem {
  const target = randInt(2, 10);
  const id = `k-oa-a3-gen-${++counter}`;

  const correctPair = pickPair(target);
  const choices = shuffle([
    { content: correctPair, correct: true },
    // One off is a counting slip.
    ...pickWrongAnswers(target, 2, 10, [target - 1, target + 1]).map((total) => ({
      content: pickPair(total),
      correct: false,
    })),
  ]);

  return {
    id,
    standard: "K.OA.A.3",
    variant: "find_pair",
    question: {
      content: `**Which pair of numbers makes $${target}$?**\n\n[[☃ radio 1]]`,
      widgets: {
        "radio 1": {
          type: "radio",
          options: { choices },
        },
      },
    },
    hints: [
      { content: `Try adding each pair to see which one equals ${target}.` },
      { content: `The answer is $${correctPair} = ${target}$.` },
    ],
  };
}
