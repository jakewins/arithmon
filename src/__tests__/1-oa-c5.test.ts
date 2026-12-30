import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-c5";
import { gradeProblem } from "../game/data/problems";
import { different, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, generate).map((problem) => {
  const shown = toShownProblem(problem);
  const [, start, steps] = shown.question.match(/(\d+)\D+(\d+)/)!.map(Number);
  return {
    variant: problem.variant,
    widget: Object.values(problem.question.widgets)[0],
    answer: Number(gradeProblem(problem, NaN).expected),
    start,
    steps,
    hints: shown.hints,
  };
});

const DIFFERENT = different(PROBLEMS);

// `problems.test.ts` works out the answers from the shown text.
describe("1.OA.C.5 problem generator", () => {
  it("counts 1, 2 or 3 steps from a number of 5 or more, within 20", () => {
    for (const { start, steps, answer } of DIFFERENT) {
      expect([1, 2, 3]).toContain(steps);
      expect(start).toBeGreaterThanOrEqual(5);
      expect(Math.max(start, answer)).toBeLessThanOrEqual(20);
      expect(answer).toBeGreaterThanOrEqual(0);
    }
  });

  it.each(["count_on", "count_back", "add_fact", "subtract_fact"])("often asks %s", (variant) => {
    const share = PROBLEMS.filter((problem) => problem.variant === variant).length / 5000;
    expect(share).toBeGreaterThan(0.14);
  });

  it("starts the number line at the first number of the fact", () => {
    for (const { widget, start } of DIFFERENT) {
      if (widget.type === "number-line") expect(widget.options.start).toBe(start);
    }
  });

  it("says the numbers in the hints one by one, up to the answer", () => {
    for (const { hints, steps, start, answer } of DIFFERENT) {
      expect(hints).toHaveLength(steps === 1 ? 2 : 3);
      if (steps === 1) continue;
      const said = hints[2].split(".")[0].split(", ").map(Number);
      const step = Math.sign(answer - start);
      expect(said).toEqual(Array.from({ length: steps }, (_, i) => start + step * (i + 1)));
      expect(said[steps - 1]).toBe(answer);
      expect(hints[1]).toBe(`Say ${steps} numbers:\n${said.slice(0, -1).join(", ")}, ...`);
    }
  });
});
