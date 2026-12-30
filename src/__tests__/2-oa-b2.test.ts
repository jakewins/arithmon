import { describe, expect, it } from "vitest";
import { gradeProblem } from "../game/data/problems";
import { generate } from "../game/data/skills/2-oa-b2";
import { countLines, falseStatements, textFaults, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 20_000 }, () => {
  const problem = generate();
  const { question, hints } = toShownProblem(problem);
  const answer = Number(gradeProblem(problem, NaN).expected);
  const { variant } = problem;
  const [first, second] = question.match(/\d+/g)!.map(Number);
  // The two one-digit numbers of the fact.
  const pair = { plus: [first, second], minus: [second, answer], missing: [first, answer] }[
    variant
  ]!;
  return { variant, question, hints, answer, pair };
});

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` works out the answers from the shown text.
describe("2.OA.B.2 problem generator", () => {
  it("asks for every pair of one-digit numbers, and for no others", () => {
    const pairs = new Set(PROBLEMS.map(({ pair }) => pair.join(" + ")));
    expect(pairs.size).toBe(100);
    expect(PROBLEMS.filter(({ pair }) => Math.max(...pair) > 9)).toEqual([]);
  });

  it("mostly has a total over 10", () => {
    expect(shareOf(({ pair: [a, b] }) => a + b > 10)).toBeGreaterThan(0.65);
  });

  it.each(["plus", "minus", "missing"])("often asks for a %s fact", (variant) => {
    expect(shareOf((problem) => problem.variant === variant)).toBeGreaterThan(0.2);
  });

  it("has short and right hints for every pair", () => {
    // Each different problem once, or this is too slow on a busy machine.
    const different = new Map(PROBLEMS.map((problem) => [JSON.stringify(problem), problem]));
    for (const { question, hints, answer } of different.values()) {
      const faults = hints.flatMap((hint) => [
        ...falseStatements(hint, String(answer)),
        ...textFaults(hint),
        ...hint.split("\n").filter((line) => countLines(line) > 1),
      ]);
      expect(faults, question).toEqual([]);
      expect(hints.length, question).toBeLessThanOrEqual(3);
      const isAnswerShown = new RegExp(`(?<!\\d)${answer}(?!\\d)`).test(hints[hints.length - 1]);
      expect(isAnswerShown, question).toBe(true);
    }
  });
});
