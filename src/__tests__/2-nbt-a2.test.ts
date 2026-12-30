import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-a2";
import { countLines, solveShown, toShownProblem } from "./_shownProblem";

const STEPS = { ones: 1, fives: 5, tens: 10, hundreds: 100 };

const PROBLEMS = Array.from({ length: 4000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const [, row] = shown.question.split("\n");
  const answer = Number(solveShown(shown));
  const numbers = row.split(", ").map((n) => (n === "?" ? answer : Number(n)));
  const name = problem.variant.split("_")[0] as keyof typeof STEPS;
  return { ...shown, row, answer, numbers, step: STEPS[name] };
});

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.A.2 problem generator", () => {
  it.each(Object.values(STEPS))("often counts by %i, from a multiple of it", (step) => {
    const rows = PROBLEMS.filter((problem) => problem.step === step);
    expect(rows.length / PROBLEMS.length).toBeGreaterThan(0.15);
    for (const { numbers } of rows) {
      expect(numbers[1] - numbers[0]).toBe(step);
      expect(numbers[0] % step).toBe(0);
    }
  });

  it("goes up to 1000, and often to a new hundred", () => {
    expect(shareOf(({ answer }) => answer === 1000)).toBeGreaterThan(0.02);
    expect(shareOf(({ answer }) => answer % 100 === 0)).toBeGreaterThan(0.4);
  });

  it("shows two numbers next to each other, and no choice that is in the row", () => {
    for (const { row, choices } of PROBLEMS) {
      expect(row).toMatch(/\d, \d/);
      expect(row.split(", ").filter((n) => choices.includes(n))).toEqual([]);
    }
  });

  it("has hints that name the step and keep their lines", () => {
    for (const { hints, step, row } of PROBLEMS) {
      expect(hints[1], row).toContain(`Each number is ${step} more.`);
      const lines = hints.join("\n").split("\n");
      expect(lines.filter((line) => countLines(line) > 1)).toEqual([]);
    }
  });
});
