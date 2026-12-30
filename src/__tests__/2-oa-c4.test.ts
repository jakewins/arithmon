import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-oa-c4";
import { countLines, toShownProblem, valueOf } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 4000 }, () => {
  const problem = generate();
  const { figure, ...shown } = toShownProblem(problem);
  const [rows, inRow] =
    figure?.type === "array"
      ? [figure.rows, figure.columns]
      : shown.question.match(/\d+/g)!.map(Number);
  return { variant: problem.variant, ...shown, rows, inRow };
});
const of = (variant: string) => PROBLEMS.filter((problem) => problem.variant === variant);

// `problems.test.ts` works out the answers from the shown text and picture.
describe("2.OA.C.4 problem generator", () => {
  it.each([
    ["picture_total", 1, 25],
    ["picture_sum", 2, 16],
    ["rows_in_words", 2, 16],
  ])("%s has every size from %i to 5", (variant, min, count) => {
    const sizes = of(variant).map(({ rows, inRow }) => [rows, inRow]);
    expect(new Set(sizes.map(String)).size).toBe(count);
    expect(Math.min(...sizes.flat())).toBe(min);
    expect(Math.max(...sizes.flat())).toBe(5);
  });

  it("mostly has two or more rows and columns", () => {
    const large = PROBLEMS.filter(({ rows, inRow }) => rows > 1 && inRow > 1);
    expect(large.length / PROBLEMS.length).toBeGreaterThan(0.9);
  });

  it("offers one sum with the right total, and three that fit on a button", () => {
    for (const { choices, rows, inRow } of of("picture_sum")) {
      expect(choices.length).toBe(4);
      expect(choices.filter((choice) => valueOf(choice) === rows * inRow).length).toBe(1);
      expect(Math.max(...choices.map((choice) => choice.length))).toBeLessThanOrEqual(17);
    }
  });

  it("has hints that keep their lines", () => {
    const lines = new Set(PROBLEMS.flatMap(({ hints }) => hints.join("\n").split("\n")));
    expect([...lines].filter((line) => countLines(line) > 1)).toEqual([]);
  });
});
