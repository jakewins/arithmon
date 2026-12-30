import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-a3";
import { countLines, different, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 6000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  return { variant: problem.variant, ...shown, answer: solveShown(shown) };
});

function withVariant(...variants: string[]) {
  return PROBLEMS.filter(({ variant }) => variants.includes(variant));
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.A.3 problem generator", () => {
  it.each(["words_write", "words_choose", "add_parts", "missing_part"])(
    "asks %s in 15 to 35%%",
    (variant) => {
      const share = withVariant(variant).length / PROBLEMS.length;
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.35);
    },
  );

  it("has words for all sizes of numbers, often with a 0 or a teen", () => {
    const read = withVariant("words_write", "words_choose").map(({ answer }) => answer);
    const shareOf = (pattern: RegExp) => read.filter((n) => pattern.test(n)).length / read.length;
    expect(shareOf(/^[1-9]0[1-9]$/)).toBeGreaterThan(0.1);
    expect(shareOf(/^[1-9]1\d$/)).toBeGreaterThan(0.15);
    expect(shareOf(/^\d\d$/)).toBeGreaterThan(0.05);
    expect(shareOf(/^1000$/)).toBeGreaterThan(0.01);
  });

  it.each([
    ["as it is heard, 7006", /^\d0[1-9]$/, (n: string) => `${n[0]}00${n[2]}`],
    ["as it is heard, 70043", /^\d[1-9][1-9]$/, (n: string) => `${n[0]}00${n.slice(1)}`],
    ["without the 0 of 706", /^\d0[1-9]$/, (n: string) => n[0] + n[2]],
    ["without the 0 of 760", /^\d[1-9]0$/, (n: string) => n.slice(0, 2)],
  ])("often offers the number %s", (_, pattern, toMistake) => {
    const shown = withVariant("words_choose", "add_parts").filter(
      ({ answer, choices }) => choices.length > 0 && pattern.test(answer),
    );
    const offered = shown.filter(({ choices, answer }) => choices.includes(toMistake(answer)));
    expect(offered.length / shown.length).toBeGreaterThan(0.5);
  });

  // Half of the time by design, because another mistake comes first on the same side.
  it.each([
    [
      "of tens for a teen, 430 for 413",
      /^\d?1[3-9]$/,
      (n: string) => `${n.slice(0, -2)}${n.slice(-1)}0`,
    ],
    [
      "of a teen for tens, 413 for 430",
      /^\d?[3-9]0$/,
      (n: string) => `${n.slice(0, -2)}1${n.slice(-2, -1)}`,
    ],
  ])("also offers the number %s", (_, pattern, toMistake) => {
    const shown = withVariant("words_choose").filter(({ answer }) => pattern.test(answer));
    const offered = shown.filter(({ choices, answer }) => choices.includes(toMistake(answer)));
    expect(offered.length / shown.length).toBeGreaterThan(0.25);
  });

  it("has no words on the choices, and a line of its own for the words", () => {
    const faulty = PROBLEMS.filter(
      ({ question, choices }) =>
        choices.some((choice) => /\D/.test(choice)) ||
        question.split("\n").some((line) => countLines(line) > 1),
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("keeps the lines of the hints, and has the answer only in the last one", () => {
    const parts = PROBLEMS.map(({ hints, answer }) => ({ hints, answer }));
    const faulty = different(parts).filter(({ hints, answer }) => {
      const lines = hints.map((hint) => hint.split("\n"));
      const isLong = lines.some((hint) => hint.length > 5 || hint.some((l) => countLines(l) > 1));
      const early = hints.slice(0, -1).join("\n");
      return isLong || new RegExp(`answer|\\b${answer}\\b(?! (?:hundred|ten|one))`).test(early);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
