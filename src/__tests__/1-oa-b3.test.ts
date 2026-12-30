import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-b3";
import { toShownProblem, valueOf } from "./_shownProblem";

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
    for (const { question, choices, hints } of PROBLEMS) {
      expect([question, ...choices, ...hints].join(" ")).not.toMatch(/-|commut|associa/i);
    }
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
    for (const { question, hints } of PROBLEMS) {
      if (!hints.some((hint) => /make 10/.test(hint))) continue;
      const [a, b, c] = numbersIn(question);
      expect([a + b, a + c, b + c], question).toContain(10);
    }
  });

  it("gives four sums that share a number with the question, and one with the same total", () => {
    for (const { variant, question, choices } of PROBLEMS) {
      if (!variant.startsWith("same_sum")) continue;
      const numbers = numbersIn(question);
      const total = numbers.reduce((sum, n) => sum + n, 0);
      expect(choices).toHaveLength(4);
      expect(choices.filter((choice) => valueOf(choice) === total)).toHaveLength(1);
      for (const choice of choices) {
        const isShared = numbersIn(choice).some((n) => n === 10 || numbers.includes(n));
        expect(isShared, `${question} ${choice}`).toBe(true);
      }
    }
  });
});
