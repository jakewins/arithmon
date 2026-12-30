import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-oa-a1-two-steps";
import { TWO_STEP_SITUATIONS } from "../game/data/word-problems";
import { countLines, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 4000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const answer = Number(solveShown(shown));
  const numbers = [...shown.question.match(/\d+/g)!.map(Number), answer];
  return { variant: problem.variant, ...shown, answer, numbers };
});

// `word-problems.test.ts` checks every story, and `problems.test.ts` the marked answers.
describe("generator for the stories of 2.OA.A.1 with two steps", () => {
  it("tells all five kinds, each in 15 to 25%", () => {
    for (const situation of TWO_STEP_SITUATIONS) {
      const share = PROBLEMS.filter((p) => p.variant === situation).length / PROBLEMS.length;
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.25);
    }
  });

  it("has a first hint with only the first step, and always offers its value", () => {
    const faulty = PROBLEMS.filter(({ hints, choices, numbers, answer }) => {
      const [, a, sign, b] = hints[0].match(
        /^There are two steps\.\nFirst .+:\n(\d+) ([+-]) (\d+)\.$/,
      )!;
      const between = Number(a) + (sign === "+" ? 1 : -1) * Number(b);
      const isFirst = numbers[0] === Number(a) && numbers[1] === Number(b);
      const isOffered = choices.length === 0 || choices.includes(String(between));
      return !isFirst || !isOffered || between < 2 || between > 100 || between === answer;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("needs both steps: the second never undoes the first", () => {
    expect(PROBLEMS.filter(({ numbers: [start], answer }) => start === answer)).toEqual([]);
  });

  it("has numbers of 2 to 100, and starts over 20", () => {
    const faulty = PROBLEMS.filter(
      ({ numbers }) => Math.min(...numbers) < 2 || Math.max(...numbers) > 100 || numbers[0] < 21,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("keeps the lines of the hints, and says the answer only in the last one", () => {
    const faulty = PROBLEMS.filter(({ hints, answer }) => {
      const isLong = hints.some((hint) => !hint || countLines(hint) > 5);
      const isEarly = hints.slice(0, -1).some((hint) => hint.includes("answer"));
      const last = hints[hints.length - 1];
      return isLong || isEarly || !last.includes(`= ${answer}.\nThe answer is ${answer}.`);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
