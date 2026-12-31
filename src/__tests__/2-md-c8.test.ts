import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-md-c8";
import { countLines, hasNumber, hintFaults, solveShown, toShownProblem } from "./_shownProblem";

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const problem = generate();
  const shown = toShownProblem(problem);
  return { variant: problem.variant, ...shown, answer: Number(solveShown(shown)) };
});
type Problem = (typeof PROBLEMS)[number];

const COIN = /quarter|dime|nickel|penn(?:y|ies)/g;
const WORTH: Record<string, number> = { quarter: 25, dime: 10, nickel: 5, penny: 1 };

function shareOf(isIncluded: (problem: Problem) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

function coinsIn(text: string): Set<string> {
  return new Set((text.match(COIN) ?? []).map((coin) => coin.replace("ies", "y")));
}

function faultsOf({ question, hints, answer }: Problem): string[] {
  const faults = hints.flatMap((hint) => [
    ...hintFaults(hint, answer),
    ...(hint.split("\n").length > 3 ? [`${hint} is too long`] : []),
  ]);
  // A hint that counts names one coin.
  for (const hint of hints) {
    const [, step] = hint.match(/by (tens|fives)/) ?? [];
    if (step && hint.includes("dime") !== (step === "tens")) faults.push(`counts by ${step}`);
  }
  const text = hints.join("\n");
  for (const [row] of text.matchAll(/\d+(?:,\s\d+)+/g)) {
    const numbers = row.split(/,\s/).map(Number);
    const name = numbers[0] === 10 ? "dime" : "nickel";
    const [, count] = question.match(new RegExp(`(\\d+) ${name}`)) ?? [];
    if (numbers.some((n, i) => n !== (i + 1) * numbers[0]) || numbers.length !== Number(count))
      faults.push(`counts ${row}`);
  }
  for (const [, count, worth] of text.matchAll(/(\d+) pennies are (\d+) cents/g))
    if (count !== worth) faults.push("counts the pennies wrong");
  const sum = hints[hints.length - 1].match(/^(\d+) \+ \d+ =/);
  const [, first] = text.match(/That is (\d+) cents/) ?? [];
  if (first && sum?.[1] !== first) faults.push("adds other numbers");
  const early = hints.slice(0, -1).join("\n");
  if (hasNumber(early, answer) || early.includes("answer")) faults.push("answers early");
  if (!hints[hints.length - 1].endsWith(`${answer}.\nThe answer is ${answer}.`))
    faults.push("does not end at the answer");
  return faults.map((fault) => `${question}: ${fault}`);
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.MD.C.8 problem generator", () => {
  it.each([
    ["one_coin", 0.3],
    ["two_coins", 0.33],
    ["quarters", 0.06],
    ["dollars_for_both", 0.11],
    ["dollars_back", 0.11],
    ["cents_back", 0.09],
  ])("asks for %s with a share of %d", (variant, share) => {
    const real = shareOf((problem) => problem.variant === variant);
    expect(Math.abs(real - share)).toBeLessThan(0.02);
  });

  it("tells in the problem what each coin is worth", () => {
    const faulty = PROBLEMS.filter(({ question }) =>
      [...coinsIn(question)].some(
        (coin) =>
          !question.includes(`A ${coin} is ${WORTH[coin]} cent${coin === "penny" ? "." : "s."}`),
      ),
    );
    expect(faulty.slice(0, 3)).toEqual([]);
    const withQuarters = PROBLEMS.filter(({ question }) => question.includes("quarter"));
    expect(withQuarters.every(({ variant }) => variant === "quarters")).toBe(true);
    expect(PROBLEMS.filter(({ question }) => coinsIn(question).size > 2)).toEqual([]);
  });

  it("never mixes dollars and cents, and explains the sign first", () => {
    const faulty = PROBLEMS.filter(({ question, hints }) => {
      const text = [question, ...hints].join("\n");
      const [dollars, cents] = [/\$|dollar/.test(text), /¢|cent/.test(text)];
      const sign = question.match(/[$¢]/)?.[0];
      const isTold = !sign || hints[0].startsWith(`The sign ${sign} means `);
      return dollars === cents || !isTold;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(faultsOf).slice(0, 3)).toEqual([]);
    const isLong = PROBLEMS.filter(
      ({ question }) => question.split("\n").reduce((sum, line) => sum + countLines(line), 0) > 5,
    );
    expect(isLong.slice(0, 3)).toEqual([]);
  });

  it("offers the number of coins as a wrong choice", () => {
    const radio = PROBLEMS.filter(
      ({ variant, choices }) => variant === "one_coin" && choices.length,
    );
    const offered = radio.filter(({ question, choices }) =>
      choices.includes(question.match(/\d+/)![0]),
    );
    expect(offered.length / radio.length).toBeGreaterThan(0.6);
  });
});
