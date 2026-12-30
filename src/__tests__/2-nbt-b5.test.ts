import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b5";
import {
  countLines,
  different,
  falseStatements,
  solveShown,
  textFaults,
  toShownProblem,
} from "./_shownProblem";

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const answer = Number(solveShown(shown));
  const [first, second] = shown.question.match(/\d+/g)!.map(Number);
  return { variant: problem.variant, ...shown, answer, first, second };
});

/** The two numbers that make the total. */
function partsOf({ variant, first, second, answer }: (typeof PROBLEMS)[number]): number[] {
  switch (variant) {
    case "plus":
      return [first, second];
    case "missing_in_plus":
      return [Math.min(first, second), answer];
    default:
      return [second, answer];
  }
}

function makesTen(problem: (typeof PROBLEMS)[number]): boolean {
  const [a, b] = partsOf(problem);
  return (a % 10) + (b % 10) >= 10;
}

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.B.5 problem generator", () => {
  it.each(["plus", "minus", "missing_in_plus", "missing_in_minus"])("often asks %s", (variant) => {
    const asked = PROBLEMS.filter((problem) => problem.variant === variant);
    expect(asked.length / PROBLEMS.length).toBeGreaterThan(0.08);
    const share = asked.filter(makesTen).length / asked.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
  });

  it("asks what 1.NBT.C.4 and 1.NBT.C.6 do not", () => {
    // They have a plus with one digit or with tens, and a minus with tens on both sides.
    const known = PROBLEMS.filter((problem) => {
      const [a, b] = partsOf(problem);
      const isMinus = problem.variant.includes("minus");
      return isMinus ? a % 10 === 0 && b % 10 === 0 : [a, b].some((n) => n < 10 || n % 10 === 0);
    });
    expect(known).toEqual([]);
    expect(shareOf(({ variant, second }) => variant === "minus" && second < 10)).toBeGreaterThan(
      0.05,
    );
  });

  it("has true hints on short lines", () => {
    const hints = PROBLEMS.flatMap(({ hints, answer }) => hints.map((hint) => ({ hint, answer })));
    const faults = different(hints).flatMap(({ hint, answer }) => [
      ...falseStatements(hint, String(answer)),
      ...textFaults(hint),
      ...hint.split("\n").filter((line) => countLines(line) > 1),
    ]);
    expect(faults.slice(0, 3)).toEqual([]);
  });

  it("gives the answer in the last hint, and not before", () => {
    const faulty = PROBLEMS.filter(({ hints, answer }) => {
      const last = hints[hints.length - 1].split("\n").pop()!;
      const isWorked = last.startsWith("so ") && last.match(/\d+/g)!.includes(String(answer));
      return !isWorked || hints.slice(0, -1).some((hint) => hint.includes(`= ${answer}.`));
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("makes or opens a ten in the hints only when it must", () => {
    const talk = { plus: /is 1 ten/, minus: /\b\d+0 - \d\b/ };
    const faulty = different(PROBLEMS).filter((problem) => {
      const pattern = talk[problem.variant as keyof typeof talk];
      return pattern && pattern.test(problem.hints.join("\n")) !== makesTen(problem);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
