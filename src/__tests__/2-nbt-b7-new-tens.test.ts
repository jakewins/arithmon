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

  it("takes a hundred apart into ten tens, and tells what is left", () => {
    const faulty = PROBLEMS.filter(({ a, b, isPlus, hints }) => {
      const text = hints.join("\n");
      const tens = Math.floor(a / 10) % 10;
      const away = Math.floor(b / 10) % 10;
      const isOpened = !isPlus && tens < away;
      const left = text.match(
        /(\d|No) hundreds? (?:is|are) left\.\n(?:Now there are (\d+) tens\.\n)?Take (\d) tens? away\.\nThen (\d) tens? (?:is|are) left/,
      );
      if (text.includes("Take 1 hundred apart") !== isOpened) return true;
      if (!isOpened) return false;
      const hundreds = Math.floor(a / 100) - Math.floor(b / 100) - 1;
      const told = [left?.[1] === "No" ? 0 : left?.[1], left?.[2] ?? 10, left?.[3], left?.[4]];
      return String(told.map(Number)) !== String([hundreds, 10 + tens, away, 10 + tens - away]);
    });
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("tells what is left when a ten is taken apart", () => {
    const told = PROBLEMS.flatMap(({ hints }) => [
      ...hints
        .join("\n")
        .matchAll(
          /(\d+) - (\d)\.\nThere are no ones\.\nTake 1 ten apart:\nit is 10 ones\.\n(\d|No) tens? (?:is|are) left\.\nTake (\d) ones? away\.\nThen (\d) ones? (?:is|are) left/g,
        ),
    ]);
    const faulty = told.filter(([, start, digit, tens, away, ones]) => {
      const tensLeft = (Math.floor(Number(start) / 10) % 10) - 1;
      return (
        Number(tens === "No" ? 0 : tens) !== tensLeft || away !== digit || +ones !== 10 - +digit
      );
    });
    expect(told.length).toBeGreaterThan(100);
    expect(faulty.map(([text]) => text).slice(0, 3)).toEqual([]);
  });

  it("tells what there is after a new hundred", () => {
    const faulty = PROBLEMS.filter(({ a, b, isPlus, carries, hints }) => {
      const text = hints.join("\n");
      const [, all, hundreds, left] =
        text.match(
          /is (\d+) tens\.\nThat is a new hundred\.\nNow there are (\d) hundreds\nand (\d|no) tens?\b/,
        ) ?? [];
      const isRight =
        Number(all) - 10 === (left === "no" ? 0 : Number(left)) &&
        Number(hundreds) === Math.floor((a + b) / 100);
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
