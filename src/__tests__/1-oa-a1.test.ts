import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-a1";
import { SITUATIONS } from "../game/data/word-problems";
import { different } from "./_shownProblem";

function getAnswer(problem: ReturnType<typeof generate>): number {
  const widget = Object.values(problem.question.widgets)[0];
  if (widget.type === "radio") {
    const correct = widget.options.choices.find((c) => c.correct);
    return parseInt(correct!.content, 10);
  }
  if (widget.type === "numeric-input") return widget.options.answers[0].value;
  throw new Error(`Unexpected widget type: ${widget.type}`);
}

const PROBLEMS = Array.from({ length: 10_000 }, () => {
  const problem = generate();
  const text = problem.question.content.split("[[")[0]; // "[[☃ radio 1]]" has a number too
  return { variant: problem.variant, text, answer: getAnswer(problem) };
});

describe("1.OA.A.1 problem generator", () => {
  it("returns a valid PerseusProblem structure", () => {
    const problem = generate();
    expect(problem.id).toMatch(/^1-oa-a1-gen-\d+$/);
    expect(problem.standard).toBe("1.OA.A.1");
    expect(problem.hints.length).toBeGreaterThanOrEqual(1);

    const widget = Object.values(problem.question.widgets)[0];
    expect(["numeric-input", "radio"]).toContain(widget.type);
  });

  it("produces unique ids across calls", () => {
    const ids = new Set(Array.from({ length: 20 }, () => generate().id));
    expect(ids.size).toBe(20);
  });

  it("uses numbers from 1 to 20, also for the answer", () => {
    const facts = PROBLEMS.map(({ text, answer }) => [...text.match(/\d+/g)!.map(Number), answer]);
    for (const fact of different(facts)) {
      expect(fact).toHaveLength(3);
      for (const n of fact) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(20);
      }
    }
  });

  it("says 'some' and 'the rest' only for 2 or more things", () => {
    const faulty = PROBLEMS.filter(
      ({ text, answer }) => /\b[Ss]ome\b|The rest/.test(text) && !(answer >= 2),
    );
    expect(faulty).toEqual([]);
  });

  it("tells all 11 situations, the ones with an unknown result a little more often", () => {
    const counts = new Map<string, number>();
    for (const { variant } of PROBLEMS) {
      counts.set(variant, (counts.get(variant) ?? 0) + 1);
    }
    expect([...counts.keys()].sort()).toEqual([...SITUATIONS].sort());
    for (const [situation, count] of counts) {
      const isResult = /result|total/.test(situation);
      expect(count / PROBLEMS.length).toBeGreaterThan(isResult ? 0.105 : 0.065);
      expect(count / PROBLEMS.length).toBeLessThan(isResult ? 0.145 : 0.1);
    }
  });

  it("produces both numeric-input and radio widget types", () => {
    const types = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const widget = Object.values(generate().question.widgets)[0];
      types.add(widget.type);
    }
    expect(types.has("numeric-input")).toBe(true);
    expect(types.has("radio")).toBe(true);
  });

  it("radio widgets have exactly one correct choice", () => {
    for (let i = 0; i < 100; i++) {
      const widget = Object.values(generate().question.widgets)[0];
      if (widget.type === "radio") {
        const correctCount = widget.options.choices.filter((c) => c.correct).length;
        expect(correctCount).toBe(1);
      }
    }
  });
});
