import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-a4";
import { countLines, different, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 8000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const [left, right] = shown.question.match(/\d+/g)!;
  const type = Object.values(problem.question.widgets)[0].type;
  return { variant: problem.variant, type, ...shown, left, right, answer: solveShown(shown) };
});
type Problem = (typeof PROBLEMS)[number];

const UNEQUAL = PROBLEMS.filter(({ left, right }) => left !== right);

function shareOf(problems: Problem[], isRight: (problem: Problem) => boolean): number {
  return problems.filter(isRight).length / problems.length;
}

/** The place where the numbers first differ, 0 for the hundreds, or -1. */
function placeOf({ left, right }: Problem): number {
  return [0, 1, 2].findIndex((i) => left[i] !== right[i]);
}

/** Whether the bigger number also has the bigger digit in this place. */
function isBiggerAt(place: number) {
  return ({ left, right }: Problem) =>
    left > right ? left[place] > right[place] : right[place] > left[place];
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.A.4 problem generator", () => {
  it.each(["hundreds_differ", "tens_differ", "ones_differ", "same_digits", "equal"])(
    "asks %s in 12 to 32%%",
    (kind) => {
      const share = shareOf(PROBLEMS, ({ variant }) => variant === kind);
      expect(share).toBeGreaterThan(0.12);
      expect(share).toBeLessThan(0.32);
    },
  );

  it("shows what the kind says, with three digits in each number", () => {
    const sorted = (n: string) => [...n].sort().join("");
    const faulty = PROBLEMS.filter((problem) => {
      const { variant, left, right } = problem;
      const place = ["hundreds_differ", "tens_differ", "ones_differ"].indexOf(variant);
      const isKind =
        variant === "same_digits"
          ? left !== right && sorted(left) === sorted(right)
          : placeOf(problem) === place;
      return !isKind || left.length !== 3 || right.length !== 3;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("cannot be solved from one digit", () => {
    // The first digits are often the same, and the last digit tells nothing.
    expect(shareOf(UNEQUAL, ({ left, right }) => left[0] === right[0])).toBeGreaterThan(0.5);
    expect(shareOf(UNEQUAL, isBiggerAt(1))).toBeLessThan(0.65);
    expect(shareOf(UNEQUAL, isBiggerAt(2))).toBeGreaterThan(0.35);
    expect(shareOf(UNEQUAL, isBiggerAt(2))).toBeLessThan(0.55);
    const smallerHasMoreOnes = shareOf(UNEQUAL, ({ left, right }) =>
      left < right ? left[2] > right[2] : right[2] > left[2],
    );
    expect(smallerHasMoreOnes).toBeGreaterThan(0.3);
  });

  it("has the bigger number on both sides, and asks for the greater and the less", () => {
    expect(shareOf(UNEQUAL, ({ left, right }) => left > right)).toBeCloseTo(0.5, 1);
    const which = PROBLEMS.filter(({ type }) => type === "radio");
    expect(which.length / PROBLEMS.length).toBeGreaterThan(0.2);
    for (const share of [
      shareOf(which, ({ question }) => question.includes("greater")),
      shareOf(which, ({ choices, answer }) => choices[0] === answer),
    ]) {
      expect(share).toBeGreaterThan(0.4);
      expect(share).toBeLessThan(0.6);
    }
  });

  it("keeps the lines of the hints, and compares the numbers only in the last one", () => {
    const parts = UNEQUAL.map(({ hints, answer }) => ({ hints, answer }));
    const faulty = different(parts).filter(({ hints, answer }) => {
      const lines = hints.flatMap((hint) => hint.split("\n"));
      const early = hints.slice(0, -1).join("\n");
      const isEarly =
        /answer|is (?:more|less) than/.test(early) ||
        (early.includes(` ${answer} `) && /\d [<>] \d/.test(early));
      return lines.some((line) => countLines(line) > 1) || isEarly;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
