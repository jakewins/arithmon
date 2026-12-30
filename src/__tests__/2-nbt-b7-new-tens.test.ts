import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b7-new-tens";
import { readSums, sumHintFaults, type Sum } from "./_sumsTo1000";

const PROBLEMS = readSums(generate, 10_000);

function shareOf(problems: Sum[], isIncluded: (problem: Sum) => boolean): number {
  return problems.filter(isIncluded).length / problems.length;
}

function hasZeroInTheMiddle({ a, isPlus }: Sum): boolean {
  return !isPlus && Math.floor(a / 10) % 10 === 0;
}

function isHardest(problem: Sum): boolean {
  return problem.carries.length === 2 || hasZeroInTheMiddle(problem);
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("generator for the problems of 2.NBT.B.7 with new tens and hundreds", () => {
  it.each([
    [true, "ten"],
    [true, "hundred"],
    [false, "ten"],
    [false, "hundred"],
  ] as const)("asks often, if plus is %s, with one %s", (isPlus, place) => {
    const share = shareOf(
      PROBLEMS,
      (problem) => problem.isPlus === isPlus && !isHardest(problem) && problem.carries[0] === place,
    );
    expect(share).toBeGreaterThan(0.18);
    expect(share).toBeLessThan(0.27);
  });

  it("seldom asks the hardest kinds, and never an easy one", () => {
    const hardest = PROBLEMS.filter(isHardest);
    expect(hardest.length / PROBLEMS.length).toBeGreaterThan(0.07);
    expect(hardest.length / PROBLEMS.length).toBeLessThan(0.13);
    expect(shareOf(hardest, hasZeroInTheMiddle)).toBeGreaterThan(0.15);
    expect(PROBLEMS.filter(({ carries }) => carries.length === 0)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(sumHintFaults).slice(0, 3)).toEqual([]);
  });

  it("takes a hundred apart into ten tens, and tells how many are left", () => {
    const faulty = PROBLEMS.filter(({ a, b, isPlus, hints }) => {
      const text = hints.join("\n");
      const tens = Math.floor(a / 10) % 10;
      const away = Math.floor(b / 10) % 10;
      const isOpened = !isPlus && tens < away;
      const left = text.match(/Take (\d) tens? away\.\nThen (\d) tens? (?:is|are) left/);
      if (text.includes("Take a hundred apart") !== isOpened) return true;
      return isOpened && (Number(left?.[1]) !== away || Number(left?.[2]) !== 10 + tens - away);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("tells how many tens a new hundred leaves", () => {
    const faulty = PROBLEMS.filter(({ isPlus, carries, hints }) => {
      const text = hints.join("\n");
      const [, all, left] =
        text.match(/is (\d+) tens\.\nThat is a new hundred,?\nand (\d|no) tens?\b/) ?? [];
      const isRight = Number(all) - 10 === (left === "no" ? 0 : Number(left));
      // The ones can make the new hundred too: 497 + 8.
      const isTold = isRight || / to make \d00,/.test(text);
      return isPlus && carries.includes("hundred") && !isTold;
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("offers a forgotten ten or hundred most of the time", () => {
    const radio = PROBLEMS.filter((problem) => problem.choices.length > 0 && !isHardest(problem));
    const offered = radio.filter(({ isPlus, carries, answer, choices }) => {
      const size = carries[0] === "ten" ? 10 : 100;
      return choices.includes(String(isPlus ? answer - size : answer + size));
    });
    expect(offered.length / radio.length).toBeGreaterThan(0.6);
  });
});
