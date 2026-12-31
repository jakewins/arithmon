import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-md-b5";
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
  const answer = Number(solveShown(shown));
  const numbers = shown.question.match(/\d+/g)!.map(Number);
  return { variant: problem.variant, ...shown, answer, numbers };
});
type Problem = (typeof PROBLEMS)[number];

function shareOf(isIncluded: (problem: Problem) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

/** The unit of each thing, and its smallest and largest size. */
const SIZES: Record<string, [unit: string, min: number, max: number]> = {
  rope: ["feet", 8, 90],
  ribbon: ["inches", 8, 60],
  string: ["centimeters", 10, 100],
  stick: ["inches", 8, 40],
  path: ["meters", 10, 100],
  plant: ["inches", 2, 40],
  tree: ["feet", 2, 80],
  fence: ["feet", 2, 60],
  tower: ["centimeters", 2, 100],
  snake: ["inches", 2, 60],
  worm: ["inches", 3, 12],
  pencil: ["centimeters", 11, 19],
  crayon: ["centimeters", 5, 10],
  bus: ["feet", 30, 45],
  car: ["feet", 11, 17],
  shark: ["feet", 9, 20],
  seal: ["feet", 4, 7],
  whale: ["feet", 40, 95],
  boat: ["feet", 12, 38],
};

/** Each length that a story gives to a thing. */
function sizeFaults({ question, answer }: Problem): string[] {
  const told = [
    ...question.matchAll(/A ([a-z ]+) (?:is|was) (\d+) (\w+)/g),
    ...question.matchAll(/Now it (is) (\d+) (\w+)/g),
  ].map(([, name, size, unit]) => ({ name, size: Number(size), unit }));
  const rope = question.match(/^You need (\d+) (\w+) of (\w+)/);
  if (rope) told.push({ name: rope[3], size: Number(rope[1]), unit: rope[2] });
  if (question.includes("is it now")) told.push({ ...told[0], size: answer });
  const faults = told.filter(({ name, size, unit }) => {
    const [right, min, max] = SIZES[name === "is" ? told[0].name : name];
    return unit !== right || size < min || size > max;
  });
  return told.length === 0 || faults.length > 0 ? [question] : [];
}

function hintFaults({ question, hints, answer, numbers }: Problem): string[] {
  const faults = hints.flatMap((hint) => [
    ...falseStatements(hint, String(answer)),
    ...textFaults(hint),
    ...hint.split("\n").filter((line) => !line || countLines(line) > 1),
    ...(hint.split("\n").length > 4 ? [`${hint} is too long`] : []),
  ]);
  if (!hints[hints.length - 1].endsWith(`= ${answer}.\nThe answer is ${answer}.`))
    faults.push("does not end at the answer");
  const [, more, ten] = hints.join("\n").match(/First add (\d+) to make (\d+)/) ?? [];
  if (more && !hints[hints.length - 1].includes(` + ${more} = ${ten}.`)) faults.push("wrong ten");
  // One way only.
  if (/Take/.test(hints.join()) && /Count up/.test(hints.join())) faults.push("has two ways");
  const early = hints.slice(0, -1).join("\n");
  if (new RegExp(`\\b(?:${answer}|answer)\\b`).test(early)) faults.push("answers early");
  const [, a, b] = hints[0].match(/(\d+) [+-] (?:\?|(\d+))/)!;
  if (!numbers.includes(Number(a)) || (b && !numbers.includes(Number(b))))
    faults.push("the equation has other numbers");
  return faults.map((fault) => `${question}: ${fault}`);
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.MD.B.5 problem generator", () => {
  it.each(["cut", "grow", "compare", "need", "grown"])("tells stories of the kind %s", (kind) => {
    expect(shareOf(({ variant }) => variant === kind)).toBeCloseTo(0.2, 1);
  });

  it("has small numbers more often than big ones", () => {
    const largest = ({ numbers, answer }: Problem) => Math.max(...numbers, answer);
    expect(shareOf((problem) => largest(problem) <= 20)).toBeGreaterThan(0.5);
    expect(shareOf((problem) => largest(problem) > 50)).toBeGreaterThan(0.03);
    expect(shareOf((problem) => largest(problem) > 50)).toBeLessThan(0.15);
    // "1 feet" would be wrong.
    expect(PROBLEMS.filter(({ numbers, answer }) => Math.min(...numbers, answer) < 2)).toEqual([]);
  });

  it("gives each thing a size that makes sense", () => {
    expect(PROBLEMS.flatMap(sizeFaults).slice(0, 3)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(hintFaults).slice(0, 3)).toEqual([]);
    const isLong = PROBLEMS.filter(({ question }) => countLines(question) > 5);
    expect(isLong.slice(0, 3)).toEqual([]);
  });

  it("offers the answer with the wrong sign", () => {
    const radio = PROBLEMS.filter(({ choices }) => choices.length > 0);
    const offered = radio.filter(({ choices, numbers: [a, b], answer }) =>
      choices.includes(String(answer === a + b ? Math.abs(a - b) : a + b)),
    );
    expect(offered.length / radio.length).toBeGreaterThan(0.4);
  });
});
