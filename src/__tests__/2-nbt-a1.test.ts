import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-a1";
import { countLines, different, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 5000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  return { variant: problem.variant, ...shown, answer: solveShown(shown) };
});

function withVariant(...variants: string[]) {
  return PROBLEMS.filter(({ variant }) => variants.includes(variant));
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.A.1 problem generator", () => {
  it.each([
    ["split", 0.35, 0.45],
    ["build", 0.35, 0.45],
    ["count_hundreds", 0.05, 0.12],
    ["write_hundreds", 0.05, 0.12],
    ["ten_tens", 0.01, 0.05],
  ])("asks %s in %d to %d", (variant, low, high) => {
    const share = withVariant(variant).length / PROBLEMS.length;
    expect(share).toBeGreaterThan(low);
    expect(share).toBeLessThan(high);
  });

  it("often has a 0 for the tens or the ones", () => {
    const numbers = withVariant("split", "build").map(({ answer }) => answer.replace(/,/g, ""));
    expect(numbers.filter((n) => !/^[1-9]\d\d$/.test(n))).toEqual([]);
    const shareOf = (pattern: RegExp) =>
      numbers.filter((n) => pattern.test(n)).length / numbers.length;
    expect(shareOf(/^.0[1-9]/)).toBeGreaterThan(0.15);
    expect(shareOf(/^.[1-9]0/)).toBeGreaterThan(0.1);
  });

  it("offers the number without its 0", () => {
    const withZero = withVariant("build").filter(({ choices, answer }) => {
      return choices.some((n) => Number(n) < Number(answer)) && /^\d(0[1-9]|[1-9]0)$/.test(answer);
    });
    expect(withZero.length).toBeGreaterThan(100);
    const faulty = withZero.filter(
      ({ choices, answer }) => !choices.includes(answer.replace("0", "")),
    );
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("has numbers over 999 only in a wrong choice", () => {
    const largest = (texts: string[]) => Math.max(...texts.join(" ").match(/\d+/g)!.map(Number));
    const faulty = PROBLEMS.filter(
      ({ question, hints, answer }) => largest([question, ...hints, answer]) > 999,
    );
    expect(faulty.slice(0, 3)).toEqual([]);
    const writtenOut = withVariant("build").filter(({ choices, answer }) =>
      choices.includes(`${answer[0]}0${answer.slice(1)}`),
    );
    expect(writtenOut.length).toBeGreaterThan(100);
  });

  it("keeps the lines of the hints, and has the answer only in the last one", () => {
    const parts = PROBLEMS.map(({ hints, answer }) => ({ hints, answer }));
    const faulty = different(parts).filter(({ hints, answer }) => {
      const isLong = hints
        .join("\n")
        .split("\n")
        .some((line) => countLines(line) > 1);
      const early = hints.slice(0, -1).join("\n");
      const isEarly = answer.includes(",")
        ? /\d hundred/.test(early)
        : /answer/.test(early) || new RegExp(`\\b${answer}\\b`).test(early);
      return isLong || isEarly;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });
});
