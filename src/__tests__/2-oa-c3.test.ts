import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-oa-c3";
import { countLines, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 3000 }, () => {
  const { variant, ...problem } = generate();
  return { variant, ...toShownProblem({ variant, ...problem }) };
});
const of = (variant: string) => PROBLEMS.filter((problem) => problem.variant === variant);
const different = (texts: string[]) => new Set(texts).size;

// `problems.test.ts` works out the answers from the shown text and picture.
describe("2.OA.C.3 problem generator", () => {
  it("asks for each number of objects and each number from 1 to 20, half of them odd", () => {
    expect(different(of("picture").map(({ figure }) => JSON.stringify(figure)))).toBe(3 * 20);
    expect(different(of("number").map(({ question }) => question))).toBe(20);
    const answers = [...of("picture"), ...of("number")].map(solveShown);
    const odd = answers.filter((answer) => answer === "Odd").length / answers.length;
    expect(odd).toBeGreaterThan(0.44);
    expect(odd).toBeLessThan(0.56);
  });

  it("always shows Odd before Even", () => {
    const choices = [...of("picture"), ...of("number")].map((problem) => problem.choices.join());
    expect(new Set(choices)).toEqual(new Set(["Odd,Even"]));
  });

  it("asks for every double up to 20", () => {
    expect(different(of("same_number_twice").map(({ question }) => question))).toBe(10);
    expect(different(of("equal_groups").map(({ question }) => question))).toBe(10);
  });

  it("offers unequal groups with the right total, and equal ones with another total", () => {
    for (const { question, choices } of of("equal_groups")) {
      const total = Number(question.match(/\d+/)![0]);
      const sums = choices.map((choice) => choice.split(" + ").map(Number));
      expect(choices.length).toBe(4);
      expect(different(choices)).toBe(4);
      expect(sums.some(([a, b]) => a !== b && a + b === total)).toBe(true);
      expect(sums.some(([a, b]) => a === b && a + b !== total)).toBe(true);
    }
  });

  it("has hints that keep their lines", () => {
    const lines = new Set(PROBLEMS.flatMap(({ hints }) => hints.join("\n").split("\n")));
    expect([...lines].filter((line) => countLines(line) > 1)).toEqual([]);
  });
});
