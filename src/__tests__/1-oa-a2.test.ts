import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-a2";
import { THREE_NUMBER_SITUATIONS } from "../game/data/word-problems";
import { countLines, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, () => {
  const problem = generate();
  const { question } = toShownProblem(problem);
  return { variant: problem.variant, question, numbers: question.match(/\d+/g)!.map(Number) };
});

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` works out the answers from the shown text.
describe("1.OA.A.2 problem generator", () => {
  it("has three numbers of 1 or more, with a total up to 20, on at most five lines", () => {
    // The names make nearly all problems different, so one `expect` for all of them.
    const faulty = PROBLEMS.filter(({ question, numbers }) => {
      const total = numbers.reduce((sum, n) => sum + n, 0);
      const isRight = numbers.length === 3 && Math.min(...numbers) >= 1 && total <= 20;
      return !isRight || countLines(question) > 5;
    });
    expect(faulty).toEqual([]);
  });

  it("has a pair that makes ten in about a third of the problems", () => {
    const share = shareOf(({ numbers: [a, b, c] }) => [a + b, b + c, a + c].includes(10));
    expect(share).toBeGreaterThan(0.29);
    expect(share).toBeLessThan(0.38);
  });

  it.each(THREE_NUMBER_SITUATIONS)("tells %s in about a third", (situation) => {
    const share = shareOf(({ variant }) => variant === situation);
    expect(share).toBeGreaterThan(0.29);
    expect(share).toBeLessThan(0.38);
  });
});
