import { describe, expect, it } from "vitest";
import { generate, isGivenAway, minusSteps, plusSteps } from "../game/data/skills/2-oa-a1";
import { HARD_COMPARISONS, SITUATIONS } from "../game/data/word-problems";
import { countLines, different, hasNumber, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 8000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const answer = Number(solveShown(shown));
  const numbers = [...shown.question.match(/\d+/g)!.map(Number), answer];
  return { variant: problem.variant, ...shown, answer, numbers };
});

function withVariant(...variants: string[]) {
  return PROBLEMS.filter(({ variant }) => variants.includes(variant));
}

// `word-problems.test.ts` checks every story, and `problems.test.ts` the marked answers.
describe("2.OA.A.1 problem generator", () => {
  it("tells all 11 situations, each in 6 to 13%", () => {
    const counts = SITUATIONS.map((situation) => {
      const harder = HARD_COMPARISONS.filter((hard) => hard.startsWith(situation));
      return withVariant(situation, ...harder).length / PROBLEMS.length;
    });
    expect(counts.reduce((sum, share) => sum + share, 0)).toBeCloseTo(1);
    expect(Math.min(...counts)).toBeGreaterThan(0.06);
    expect(Math.max(...counts)).toBeLessThan(0.13);
  });

  it("uses the harder wording in at least a third of the stories that can have it", () => {
    const hard = withVariant(...HARD_COMPARISONS).length;
    const easy = withVariant("compare_bigger", "compare_smaller").length;
    expect(hard / (hard + easy)).toBeGreaterThan(1 / 3);
  });

  it("names the child with more first in about half of the stories about a difference", () => {
    const stories = withVariant("compare_difference");
    const share = stories.filter(({ numbers: [a, b] }) => a > b).length / stories.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
  });

  it("has numbers of 2 to 100, with one over 20", () => {
    const faulty = PROBLEMS.filter(
      ({ numbers }) =>
        Math.min(...numbers) < 2 || Math.max(...numbers) > 100 || Math.max(...numbers) < 21,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("offers the answer with the wrong sign", () => {
    const wrongSign = PROBLEMS.filter(({ choices, numbers: [a, b], answer }) => {
      const other = answer === a + b ? Math.abs(a - b) : a + b;
      return choices.includes(String(other));
    });
    const radio = PROBLEMS.filter(({ choices }) => choices.length > 0);
    // Some sums are over 100.
    expect(wrongSign.length / radio.length).toBeGreaterThan(0.4);
  });

  it("keeps the lines of the hints, and says the answer only in the last one", () => {
    const parts = PROBLEMS.map(({ hints, answer }) => ({ hints, answer }));
    const faulty = different(parts).filter(({ hints, answer }) => {
      const isLong = hints.some((hint) => !hint || countLines(hint) > 5);
      const early = hints.slice(0, -1).join("\n");
      return isLong || early.includes(`= ${answer}.`) || early.includes("answer");
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("does not name the answer in the first step, for every pair of numbers", () => {
    const faulty: string[] = [];
    for (let whole = 21; whole <= 100; whole++) {
      for (let known = 2; known <= whole - 2; known++) {
        const answer = whole - known;
        if (hasNumber(plusSteps(known, answer)[0], whole)) faulty.push(`${known} + ${answer}`);
        // In 40 - 20 and 41 - 21 it is a number to take away.
        const isTaken = answer === known || answer === known - (known % 10);
        const isNamed = !isTaken && hasNumber(minusSteps(whole, known)[0], answer);
        if (isNamed !== isGivenAway(whole, known)) faulty.push(`${whole} - ${known}`);
      }
    }
    expect(faulty).toEqual([]);
    const given = PROBLEMS.filter(({ numbers }) => [10, 90, 100].every((n) => numbers.includes(n)));
    expect(given.slice(0, 3)).toEqual([]);
  });
});
