import { describe, expect, it } from "vitest";
import { gradeProblem } from "../game/data/problems";
import { generate } from "../game/data/skills/1-nbt-c6";
import { different, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, () => {
  const problem = generate();
  const { question, choices } = toShownProblem(problem);
  const answer = Number(gradeProblem(problem, NaN).expected);
  return { variant: problem.variant, question, choices, answer };
});

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` works out the answers from the shown text.
describe("1.NBT.C.6 problem generator", () => {
  it("takes tens from tens, 10 to 90", () => {
    const facts = PROBLEMS.map(({ variant, question, answer }) => ({ variant, question, answer }));
    for (const { variant, question, answer } of different(facts)) {
      const unit = variant === "in_tens" ? 1 : 10;
      const [first, second] = question.match(/\d+/g)!.map(Number);
      const takenAway = variant === "missing_part" ? answer : second;
      for (const n of [first, takenAway]) {
        expect(n % unit, question).toBe(0);
        expect(n / unit, question).toBeGreaterThanOrEqual(1);
        expect(n / unit, question).toBeLessThanOrEqual(9);
      }
      expect(answer % unit, question).toBe(0);
    }
  });

  it.each(["take_away", "in_tens", "missing_part"])("often asks %s", (variant) => {
    expect(shareOf((problem) => problem.variant === variant)).toBeGreaterThan(0.2);
  });

  it("sometimes has nothing left, in at most 10%", () => {
    const share = shareOf(({ answer }) => answer === 0);
    expect(share).toBeGreaterThan(0.02);
    expect(share).toBeLessThan(0.1);
  });

  it("offers another multiple of 10 with each answer in tens", () => {
    for (const { variant, question, choices } of different(PROBLEMS)) {
      if (variant === "in_tens" || choices.length === 0) continue;
      const tens = choices.filter((choice) => Number(choice) % 10 === 0);
      expect(tens.length, `${question} ${choices}`).toBeGreaterThan(1);
    }
  });
});
