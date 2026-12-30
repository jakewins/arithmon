import { describe, expect, it } from "vitest";
import type { ProblemWidget } from "../game/data/problems";
import {
  differenceMistakes,
  makeRadioWidget,
  pickWrongAnswers,
  sumMistakes,
} from "../game/data/radio-helpers";
import { SKILL_NODES, type SkillNodeId } from "../game/skilltree";
import { toShownProblem, valueOf } from "./_shownProblem";

/** How often the right answer is the smallest, second smallest, ... of four. */
function rankShares(samples: { right: number; values: number[] }[]): number[] {
  const counts = [0, 0, 0, 0];
  for (const { right, values } of samples) counts[values.filter((n) => n < right).length]++;
  return counts.map((count) => count / samples.length);
}

function expectEvenRanks(shares: number[]) {
  expect(Math.min(...shares), `${shares}`).toBeGreaterThan(0.1);
  expect(Math.max(...shares), `${shares}`).toBeLessThan(0.45);
}

describe("makeRadioWidget", () => {
  it.each([
    [0, 20],
    [0, 99],
  ])("hides the right answer among the sizes, %i to %i", (min, max) => {
    const samples = Array.from({ length: 10_000 }, () => {
      const right = min + Math.floor(Math.random() * (max - min + 1));
      const { choices } = makeRadioWidget(right, min, max).options;
      return { right, values: choices.map(({ content }) => Number(content)) };
    });
    expectEvenRanks(rankShares(samples));
  });
});

describe("pickWrongAnswers", () => {
  it("gives three different wrong answers within the range, for every answer", () => {
    for (let answer = 0; answer <= 20; answer++) {
      for (let i = 0; i < 100; i++) {
        const wrong = pickWrongAnswers(answer, 0, 20, [answer, answer, -3, 25, 7, 7]);
        expect(new Set([answer, ...wrong]).size).toBe(4);
        expect(wrong.every((n) => n >= 0 && n <= 20)).toBe(true);
      }
    }
  });

  it("gives what there is in a small range", () => {
    expect(pickWrongAnswers(3, 2, 4).sort()).toEqual([2, 4]);
  });

  it.each([
    ["38 + 5", 43, sumMistakes(38, 5), 33],
    ["9 - 4", 5, differenceMistakes(9, 4), 13],
    ["13 - 4", 9, differenceMistakes(13, 4), 19],
  ])("offers a real mistake for %s most of the time", (_, answer, mistakes, mistake) => {
    const offers = Array.from({ length: 1000 }, () => pickWrongAnswers(answer, 0, 99, mistakes));
    expect(offers.filter((wrong) => wrong.includes(mistake)).length).toBeGreaterThan(650);
  });
});

/**
 * 2.NBT.A.4 offers the two numbers of the question. Its own test checks which is right.
 * 2.MD.B.6 has no choices.
 */
const WITHOUT_FOUR_NUMBERS: SkillNodeId[] = [
  "1.NBT.B.3",
  "1.OA.D.7",
  "2.OA.C.3",
  "2.NBT.A.4",
  "2.MD.B.6",
];

describe("choices of the skills", () => {
  it.each(SKILL_NODES.filter(({ id }) => !WITHOUT_FOUR_NUMBERS.includes(id)))(
    "$id does not give the answer away by its size",
    ({ generate }) => {
      const samples = Array.from({ length: 5000 }, generate).flatMap((problem) => {
        const widget: ProblemWidget = Object.values(problem.question.widgets)[0];
        if (widget.type !== "radio" && widget.type !== "dropdown") return [];
        const values = toShownProblem(problem).choices.map(valueOf);
        return [{ right: values[widget.options.choices.findIndex((c) => c.correct)], values }];
      });
      expect(samples.every(({ values }) => new Set(values).size === 4)).toBe(true);
      expectEvenRanks(rankShares(samples));
    },
  );
});
