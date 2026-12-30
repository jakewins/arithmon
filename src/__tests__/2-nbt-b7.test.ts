import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/2-nbt-b7";
import { readSums, sumHintFaults } from "./_sumsTo1000";

const PROBLEMS = readSums(generate, 10_000);

function shareOf(isIncluded: (problem: (typeof PROBLEMS)[number]) => boolean): number {
  return PROBLEMS.filter(isIncluded).length / PROBLEMS.length;
}

// `problems.test.ts` compares the marked answers with those from the shown text.
describe("2.NBT.B.7 problem generator", () => {
  it("asks plus and minus, some with only hundreds or tens", () => {
    expect(shareOf(({ isPlus }) => isPlus)).toBeGreaterThan(0.45);
    expect(shareOf(({ isPlus }) => isPlus)).toBeLessThan(0.55);
    const whole = shareOf(({ a, b }) => a % 10 === 0 && b % 10 === 0);
    expect(whole).toBeGreaterThan(0.2);
    expect(whole).toBeLessThan(0.4);
    for (const digits of [1, 2, 3])
      expect(shareOf(({ b }) => String(b).length === digits)).toBeGreaterThan(0.15);
  });

  it("never has a new ten or hundred, or one to take apart", () => {
    const faulty = PROBLEMS.filter(({ a, b, carries }) => a < 100 || b < 2 || carries.length > 0);
    expect(faulty.slice(0, 3)).toEqual([]);
  });

  it("goes in true small steps to the answer, one step a line", () => {
    expect(PROBLEMS.flatMap(sumHintFaults).slice(0, 3)).toEqual([]);
  });

  it("offers numbers that were lined up wrong", () => {
    const radio = PROBLEMS.filter(({ b, choices }) => b < 100 && choices.length > 0);
    const offered = radio.filter(({ a, b, isPlus, choices }) =>
      choices.includes(String(isPlus ? a + 10 * b : a - 10 * b)),
    );
    // Some are under 0 or over 999.
    expect(offered.length / radio.length).toBeGreaterThan(0.25);
  });
});
