import { describe, expect, it } from "vitest";
import type { LineScale } from "../game/data/problems";
import { generate } from "../game/data/skills/2-md-b6";
import {
  countLines,
  falseStatements,
  solveShown,
  textFaults,
  toShownProblem,
} from "./_shownProblem";

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const widget = Object.values(problem.question.widgets)[0];
  const options = widget.type === "number-line" ? widget.options : undefined;
  const jump = shown.figure?.type === "number-line" ? shown.figure.jump : undefined;
  const line = (options ?? shown.figure) as LineScale;
  const answer = Number(solveShown(shown));
  return { variant: problem.variant, ...shown, options, jump, line, answer };
});
type Problem = (typeof PROBLEMS)[number];

function shareOf(isIncluded: (problem: Problem) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

function hintFaults({ question, variant, hints, answer, line }: Problem): string[] {
  const text = hints.join("\n");
  const faults = hints.flatMap((hint) => [
    ...falseStatements(hint, String(answer)),
    ...textFaults(hint),
    ...hint.split("\n").filter((row) => !row || countLines(row) > 1),
    ...(hint.split("\n").length > 4 ? [`${hint} is too long`] : []),
  ]);
  if (!text.includes(`Each small mark is ${line.step}.`)) faults.push("wrong size of the marks");
  const last = variant === "place" ? `= ${answer}.\nThe jump from 0` : `The answer is ${answer}.`;
  if (!hints[hints.length - 1].includes(last)) faults.push("does not end at the answer");
  const [, label, marks] = text.match(/(\d+)\.\n(?:Then|Go|Count) (\d+) small/) ?? [];
  if (marks && Number(label) + Number(marks) * line.step !== answer) faults.push("counts wrong");
  for (const [, middle] of text.matchAll(/to get to (\d+)/g))
    if (Number(middle) % 10 !== 0) faults.push(`${middle} is not a round number`);
  return faults.map((fault) => `${question}: ${fault}`);
}

/** The sums in the hints lead from the first number to the answer. */
function showFaults({ question, options, hints, answer }: Problem): string[] {
  const [, a, sign, b] = question.match(/(\d+) ([+-]) (\d+)/)!;
  let [reached, changed] = [Number(a), 0];
  for (const [, start, way, jump, end] of hints
    .join("\n")
    .matchAll(/(\d+) ([+-]) (\d+) = (\d+)/g)) {
    if (Number(start) !== reached || way !== sign) return [`${question}: jumps to ${start}`];
    [reached, changed] = [Number(end), changed + Number(jump)];
  }
  // Or the hint that names the jump would give the answer.
  if (answer === Number(b)) return [`${question}: the answer is in it`];
  const isRight = reached === answer && changed === Number(b) && options?.start === Number(a);
  return isRight && options?.showsJump ? [] : [`${question}: ends at ${reached}`];
}

// `problems.test.ts` compares the marked answers with those from the shown text and picture.
describe("2.MD.B.6 problem generator", () => {
  it.each([
    ["place", 0.15],
    ["show_plus", 0.25],
    ["show_minus", 0.25],
    ["length_from_0", 0.1],
    ["length", 0.15],
    ["landing", 0.1],
  ])("asks for %s with a share of %d", (variant, share) => {
    expect(shareOf((problem) => problem.variant === variant)).toBeCloseTo(share, 1);
  });

  it("has lines from 0 to 20, 50 and 100, with all numbers on a mark", () => {
    for (const [end, step] of [
      [20, 1],
      [50, 5],
      [100, 5],
    ]) {
      expect(
        shareOf(({ line }) => line.range.join() === `0,${end}` && line.step === step),
      ).toBeGreaterThan(0.2);
    }
    const faulty = PROBLEMS.filter(({ line, options, jump, answer }) =>
      [options?.start ?? 0, jump?.from ?? 0, jump?.to ?? 0, answer].some(
        (n) => n < 0 || n > line.range[1] || n % line.step !== 0,
      ),
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(hintFaults).slice(0, 3)).toEqual([]);
    const shows = PROBLEMS.filter(({ variant }) => variant.startsWith("show"));
    expect(shows.flatMap(showFaults).slice(0, 3)).toEqual([]);
  });

  it("does not ask for a landing place or a number with a label", () => {
    const faulty = PROBLEMS.filter(
      ({ variant, line, answer }) =>
        ["place", "landing"].includes(variant) && answer % line.labelStep === 0,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("never goes to 90 or 95, where the line has no label", () => {
    const faulty = PROBLEMS.filter(({ question, options, jump, hints }) => {
      const places = [options?.start, options?.answer, jump?.from, jump?.to];
      return /\b9[05]\b/.test([question, ...hints, ...places].join(" "));
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("names the answer only in the last hint", () => {
    const faulty = PROBLEMS.filter(({ variant, hints, answer }) => {
      const early = hints
        .slice(0, -1)
        .join("\n")
        .replace(/Each small mark is \d+/, "");
      return variant !== "place" && new RegExp(`\\b${answer}\\b`).test(early);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
