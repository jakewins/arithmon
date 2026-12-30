import { describe, expect, it } from "vitest";
import { gradeProblem } from "../game/data/problems";
import { generate } from "../game/data/skills/1-nbt-a1";
import { toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, () => {
  const problem = generate();
  const { question, choices, hints } = toShownProblem(problem);
  const answer = Number(gradeProblem(problem, NaN).expected);
  const shown = question.match(/\d+/g)!.map(Number);
  return { variant: problem.variant, question, choices, hints, answer, shown };
});

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` works out the answers from the shown text.
describe("1.NBT.A.1 problem generator", () => {
  it("often goes over 100, and never over 120", () => {
    expect(shareOf(({ shown, answer }) => Math.max(...shown, answer) > 100)).toBeGreaterThan(0.42);
    expect(shareOf(({ shown, answer }) => Math.max(...shown, answer) > 120)).toBe(0);
  });

  it.each(["next", "missing", "back", "by_tens"])("often asks %s", (variant) => {
    expect(shareOf((problem) => problem.variant === variant)).toBeGreaterThan(0.17);
  });

  it.each([100, 110, 120])("often asks for the step over to %i", (ten) => {
    const isStep = ({ answer, variant }: (typeof PROBLEMS)[number]) =>
      variant !== "by_tens" && (answer === ten || answer === ten - 1);
    expect(shareOf(isStep)).toBeGreaterThan(0.025);
  });

  it("offers no choice that is in the row", () => {
    for (const { shown, choices, question } of PROBLEMS) {
      const isShown = choices.some((choice) => shown.includes(Number(choice)));
      expect(isShown, question).toBe(false);
    }
  });

  it("says in the hints which digits change", () => {
    for (const { variant, hints, answer } of PROBLEMS) {
      if (variant === "by_tens") continue;
      const [, way, neighbor] = hints[0].match(/(after|before) (\d+)\?$/)!;
      const from = Number(neighbor);
      expect(answer - from).toBe(way === "after" ? 1 : -1);
      const isSameTen = Math.floor(from / 10) === Math.floor(answer / 10);
      expect(hints[1] === "Only the last digit changes.").toBe(isSameTen);
      expect(/two digits/.test(hints[1])).toBe(from + answer === 199);
    }
  });
});
