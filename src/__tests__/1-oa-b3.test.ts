import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-b3";
import { different, toShownProblem, valueOf } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, () => {
  const problem = generate();
  return { variant: problem.variant, ...toShownProblem(problem) };
});

function numbersIn(text: string): number[] {
  return (text.match(/\d+/g) ?? []).map(Number);
}

// `problems.test.ts` works out the answers from the shown text.
describe("1.OA.B.3 problem generator", () => {
  it("never shows a minus or the names of the properties", () => {
    const texts = PROBLEMS.flatMap(({ question, choices, hints }) => [
      question,
      ...choices,
      ...hints,
    ]);
    expect([...new Set(texts)].filter((text) => /-|commut|associa/i.test(text))).toEqual([]);
  });

  it.each([
    "turn_round_sum",
    "turn_round_part",
    "make_ten_total",
    "make_ten_rest",
    "add_last_two",
    "same_sum_two",
    "same_sum_three",
  ])("often asks %s", (variant) => {
    const share = PROBLEMS.filter((problem) => problem.variant === variant).length / 5000;
    expect(share).toBeGreaterThan(0.09);
  });

  it("has a pair that makes ten when a hint says so", () => {
    const parts = PROBLEMS.map(({ question, hints }) => ({ question, hints }));
    for (const { question, hints } of different(parts)) {
      if (!hints.some((hint) => /make 10/.test(hint))) continue;
      const [a, b, c] = numbersIn(question);
      expect([a + b, a + c, b + c], question).toContain(10);
    }
  });

  it("gives four sums that share a number with the question, and one with the same total", () => {
    const sameSums = PROBLEMS.filter(({ variant }) => variant.startsWith("same_sum"));
    expect(sameSums.length).toBeGreaterThan(0);
    // The choices make nearly all problems different, so one `expect` for all of them.
    const faulty = sameSums.filter(({ question, choices }) => {
      const numbers = numbersIn(question);
      const total = numbers.reduce((sum, n) => sum + n, 0);
      const right = choices.filter((choice) => valueOf(choice) === total);
      const isShared = (choice: string) =>
        numbersIn(choice).some((n) => n === 10 || numbers.includes(n));
      return choices.length !== 4 || right.length !== 1 || !choices.every(isShared);
    });
    expect(faulty).toEqual([]);
  });
});
