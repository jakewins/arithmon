import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b9";
import {
  countLines,
  hasNumber,
  hintFaults,
  solveShown,
  toShownProblem,
  valueOf,
} from "./_shownProblem";

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  const numbers = shown.question.match(/\d+/g)!.map(Number);
  return { variant: problem.variant, ...shown, answer: solveShown(shown), numbers };
});
type Problem = (typeof PROBLEMS)[number];

function shareOf(isIncluded: (problem: Problem) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

/** What the hints must say, made from the numbers in the question. */
function expectedParts({ variant, numbers, answer }: Problem): string[] {
  const [a, b, c, , d] = numbers;
  const [tens, ones, step] = [b - (b % 10), b % 10, Math.abs(b - d)];
  switch (variant) {
    case "tens_first":
      return [`tens: ${a - (a % 10)} + ${tens}.`, `ones: ${a % 10} + ${ones}.`, "No tens or ones"];
    case "minus_in_parts":
      return [`${b} is ${tens} and ${ones}.`, `First take away ${tens}.\nThen take away ${ones} `];
    case "round_ten":
      return [`${a} needs ${c - a} more`, `Take the ${c - a} from the ${b}.`, `The ${c - a} only`];
    case "near_fact_less":
      return [`${b} and ${d}.`, `You take away ${step} less,\nso ${step} more`, `${c} + ${step} =`];
    case "near_fact_more":
      return [
        `${b} and ${d}.`,
        `You take away ${step} more,\nso ${step} fewer`,
        `${c} - ${step} =`,
      ];
    case "put_back":
      return [`${b} away from ${a}.\n${c} are left.`, `Now put the ${b} back.`, `All ${a} are`];
    case "take_back":
      return [`${c} is made of two parts:\n`, `Take away the ${d}.`, `Only the ${answer} is left`];
    default:
      throw new Error(`no rule for ${variant}`);
  }
}

function faultsOf(problem: Problem): string[] {
  const { question, hints, answer } = problem;
  const all = hints.join("\n");
  const faults = hints.flatMap((hint) => hintFaults(hint, valueOf(answer)));
  faults.push(...expectedParts(problem).filter((part) => !all.includes(part)));
  // The last line is the question with the answer in it.
  const asked = question.split("So ").pop()!;
  const same = asked.match(/^Which is the same as (.+)\?$/)?.[1];
  const worked = same ? `${same} = ${answer}` : asked.replace("?", answer);
  if (!hints[hints.length - 1].endsWith(`${worked}.`)) faults.push(`does not end with ${worked}`);
  if (countLines(question) > 1 && !question.includes("\n") && !same) faults.push("a long line");
  const early = hints.slice(0, -1).join("\n");
  if (!same && hasNumber(early, Number(answer)) && !hasNumber(question, Number(answer)))
    faults.push("gives the answer early");
  if (same && early.includes(answer)) faults.push("gives the answer early");
  return faults.map((fault) => `${question}: ${fault}`);
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.B.9 problem generator", () => {
  it.each([
    ["tens_first", 0.22],
    ["minus_in_parts", 0.18],
    ["round_ten", 0.25],
    ["near_fact", 0.15],
    ["_back", 0.2],
  ])("asks %s in %d of the problems", (kind, share) => {
    expect(Math.abs(shareOf(({ variant }) => variant.includes(kind)) - share)).toBeLessThan(0.03);
  });

  it("is short", () => {
    const isLong = ({ question }: Problem) => question.split("\n").join(" ").length > 36;
    expect(PROBLEMS.filter(isLong).slice(0, 3)).toEqual([]);
  });

  it("gives the reason in true hints that fit the numbers", () => {
    expect(PROBLEMS.flatMap(faultsOf).slice(0, 3)).toEqual([]);
  });

  it("cannot be solved with one trick", () => {
    const radio = PROBLEMS.filter(({ choices }) => choices.length > 0);
    // Neither the largest choice nor the one that has the most in common with the others.
    for (const kind of ["tens_first", "minus_in_parts"]) {
      const asked = radio.filter(({ variant }) => variant === kind);
      const largest = asked.filter(
        ({ choices, answer }) => valueOf(answer) === Math.max(...choices.map(valueOf)),
      );
      expect(largest.length / asked.length).toBeLessThan(0.65);
      const typical = asked.filter(({ choices, answer }) => {
        const inCommon = (choice: string) => {
          const others = choices.map((other) => other.split(" "));
          const parts = choice.split(" ");
          return parts.reduce((n, part, i) => n + others.filter((o) => o[i] === part).length, 0);
        };
        return choices.every((choice) => choice === answer || inCommon(choice) < inCommon(answer));
      });
      expect(typical.slice(0, 3)).toEqual([]);
    }

    // "Always one more" would be wrong too.
    const near = PROBLEMS.filter(({ variant }) => variant.startsWith("near_fact"));
    const more = near.filter(({ variant }) => variant.endsWith("less")).length / near.length;
    expect(more).toBeGreaterThan(0.5);
    expect(more).toBeLessThan(0.7);
  });

  it("offers the likely mistakes", () => {
    const offers = (kind: string, mistake: (problem: Problem) => string) => {
      const radio = PROBLEMS.filter(
        ({ variant, choices }) => variant === kind && choices.length > 0,
      );
      return radio.filter((p) => p.choices.includes(mistake(p))).length / radio.length;
    };
    const wrongSign = ({ answer }: Problem) => answer.replace(/ - (\d+)$/, " + $1");
    expect(offers("minus_in_parts", wrongSign)).toBeGreaterThan(0.5);
    // Only one of the two numbers changed.
    expect(offers("round_ten", ({ numbers }) => String(numbers[1]))).toBeGreaterThan(0.5);
    const wrongWay = ({ numbers: [, b, c, , d] }: Problem) => String(c - (b - d));
    expect(offers("near_fact_less", wrongWay)).toBeGreaterThan(0.5);
  });
});
