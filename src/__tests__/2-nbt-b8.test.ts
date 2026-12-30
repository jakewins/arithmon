import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b8";
import { countLines, different, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 6000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const base = Math.max(...shown.question.match(/\d+/g)!.map(Number));
  return { variant: problem.variant, ...shown, base, answer: Number(solveShown(shown)) };
});
type Problem = (typeof PROBLEMS)[number];

function shareOf(problems: Problem[], isRight: (problem: Problem) => boolean): number {
  return problems.filter(isRight).length / problems.length;
}

const TENS = PROBLEMS.filter(({ variant }) => variant.startsWith("ten"));
const NEW_HUNDREDS = TENS.filter(
  ({ base, answer }) => Math.floor(base / 100) !== Math.floor(answer / 100),
);

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.B.8 problem generator", () => {
  it.each([
    ["ten_more", 10],
    ["ten_less", -10],
    ["hundred_more", 100],
    ["hundred_less", -100],
  ])("asks %s in about a quarter, from 100 to 900", (kind, step) => {
    const problems = PROBLEMS.filter(({ variant }) => variant === kind);
    expect(problems.length / PROBLEMS.length).toBeGreaterThan(0.2);
    expect(problems.length / PROBLEMS.length).toBeLessThan(0.3);
    const faulty = problems.filter(
      ({ base, answer }) => base < 100 || base > 900 || answer - base !== step,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
    expect(shareOf(problems, ({ question }) => question.includes(" than "))).toBeGreaterThan(0.4);
    expect(shareOf(problems, ({ question }) => question.includes(" than "))).toBeLessThan(0.6);
  });

  it("changes the hundreds in 30 to 50% of the problems with 10", () => {
    for (const kind of ["ten_more", "ten_less"]) {
      const share =
        shareOf(NEW_HUNDREDS, ({ variant }) => variant === kind) *
        (NEW_HUNDREDS.length / TENS.length);
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.25);
    }
  });

  it("offers the answer with the hundred forgotten, and with a wrong digit", () => {
    const offered = NEW_HUNDREDS.filter(({ choices }) => choices.length > 0);
    const forgotten = shareOf(offered, ({ answer, base, choices }) =>
      choices.includes(String(answer + (answer > base ? -100 : 100))),
    );
    expect(forgotten).toBeGreaterThan(0.6);
    const hundreds = PROBLEMS.filter(
      ({ variant, choices }) => variant.startsWith("hundred") && choices.length > 0,
    );
    const wrongDigit = shareOf(hundreds, ({ answer, base, choices }) =>
      choices.includes(String(base + (answer - base) / 10)),
    );
    expect(wrongDigit).toBeGreaterThan(0.4);
  });

  it("keeps the lines of the hints, and has the answer only in the last one", () => {
    const parts = PROBLEMS.map(({ hints, answer }) => ({ hints, answer }));
    const faulty = different(parts).filter(({ hints, answer }) => {
      const lines = hints.flatMap((hint) => hint.split("\n"));
      const early = hints.slice(0, -1).join("\n");
      const isEarly = answer > 100 && new RegExp(`\\b${answer}\\b`).test(early);
      return lines.some((line) => !line || countLines(line) > 1) || isEarly || /answer/.test(early);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
