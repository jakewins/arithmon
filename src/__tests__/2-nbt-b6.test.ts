import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b6";
import {
  countLines,
  falseStatements,
  solveShown,
  textFaults,
  toShownProblem,
  valueOf,
} from "./_shownProblem";

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const shown = toShownProblem(generate());
  const numbers = shown.question.match(/\d+/g)!.map(Number);
  const ones = numbers.map((n) => n % 10);
  const pairs = ones.flatMap((a, i) => ones.slice(i + 1).filter((b) => a + b === 10)).length;
  return { ...shown, numbers, ones, pairs, answer: Number(solveShown(shown)) };
});
type Problem = (typeof PROBLEMS)[number];

function shareOf(isIncluded: (problem: Problem) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

/** Each sum in the hints may use the numbers of the question, their tens and ones, and older sums. */
function hintFaults({ question, hints, numbers, answer }: Problem): string[] {
  const faults = hints.flatMap((hint) => [
    ...falseStatements(hint, String(answer)),
    ...textFaults(hint),
    ...hint.split("\n").filter((line) => !line || countLines(line) > 1),
    ...(hint.split("\n").length > 4 ? [`${hint} is too long`] : []),
  ]);
  const known = new Set([10, ...numbers.flatMap((n) => [n, n % 10, n - (n % 10)])]);
  for (const [text, terms, sum] of hints.join("\n").matchAll(/(\d+(?: \+ \d+)+) = (\d+)/g)) {
    if (terms.split(" + ").some((term) => !known.has(Number(term))))
      faults.push(`jumps to ${text}`);
    known.add(valueOf(sum));
    // In the order of the question.
    const places = terms.split(" + ").map((term) => numbers.indexOf(Number(term)));
    if (!places.includes(-1) && places.some((place, i) => place < places[i - 1]))
      faults.push(`turns round ${text}`);
  }
  if (!hints[hints.length - 1].endsWith(`= ${answer}.\nThe answer is ${answer}.`))
    faults.push("does not end at the answer");
  const newHundred = hints
    .join("\n")
    .match(
      /is (\d+) tens\.\nThat is a new hundred\.\nNow there are 1 hundred\nand (\d|no) tens?\./,
    );
  const [, tens, left] = newHundred ?? [];
  if (answer > 99 && (Number(tens) * 10 !== answer || (Number(left) || 0) !== Number(tens) - 10))
    faults.push("is wrong about the new hundred");
  if (new RegExp(`\\b${answer}\\b`).test(hints.slice(0, -1).join("\n")))
    faults.push("gives the answer early");
  return faults.map((fault) => `${question}: ${fault}`);
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.B.6 problem generator", () => {
  it("mostly adds three small numbers, often with ones that make ten", () => {
    expect(shareOf(({ numbers }) => numbers.length === 3)).toBeGreaterThan(0.75);
    expect(shareOf(({ numbers }) => numbers.length === 4)).toBeGreaterThan(0.15);
    expect(shareOf(({ pairs }) => pairs > 0)).toBeGreaterThan(0.7);
    // Not only next to each other, where there is no order to find.
    expect(shareOf(({ ones }) => ones[0] + ones[ones.length - 1] === 10)).toBeGreaterThan(0.15);
    const faulty = PROBLEMS.filter(({ numbers }) => numbers.some((n) => n < 11 || n > 99));
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("seldom has two new tens or goes over 99", () => {
    const isHard = ({ ones, answer }: Problem) =>
      answer > 99 || ones.reduce((sum, n) => sum + n) >= 20;
    expect(shareOf(isHard)).toBeGreaterThan(0.03);
    expect(shareOf(isHard)).toBeLessThan(0.07);
    expect(PROBLEMS.filter((problem) => isHard(problem) && problem.numbers.length < 4)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(hintFaults).slice(0, 3)).toEqual([]);
  });

  it("tells to look for ones that make ten only if there are some", () => {
    const faulty = PROBLEMS.filter(
      ({ hints, pairs }) => hints[0].includes("ones that make 10") !== pairs > 0,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("offers sums with a forgotten ten or number most of the time", () => {
    const radio = PROBLEMS.filter(({ choices }) => choices.length > 0);
    const offered = radio.filter(({ numbers, answer, choices }) =>
      [10, ...numbers].some((n) => choices.includes(String(answer - n))),
    );
    expect(offered.length / radio.length).toBeGreaterThan(0.6);
  });
});
