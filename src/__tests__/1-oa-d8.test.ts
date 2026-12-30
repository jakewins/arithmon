import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-d8";
import { valueOf } from "./_shownProblem";

function getAnswer(problem: ReturnType<typeof generate>): number {
  const widget = Object.values(problem.question.widgets)[0];
  if (widget.type === "radio") {
    const correct = widget.options.choices.find((c) => c.correct);
    return parseInt(correct!.content, 10);
  }
  if (widget.type === "numeric-input") return widget.options.answers[0].value;
  throw new Error(`Unexpected widget type: ${widget.type}`);
}

describe("1.OA.D.8 problem generator", () => {
  it("returns a valid PerseusProblem structure", () => {
    const problem = generate();
    expect(problem.id).toMatch(/^1-oa-d8-gen-\d+$/);
    expect(problem.standard).toBe("1.OA.D.8");
    expect(problem.hints.length).toBeGreaterThanOrEqual(1);

    const widget = Object.values(problem.question.widgets)[0];
    expect(["numeric-input", "radio"]).toContain(widget.type);
  });

  it("produces unique ids across calls", () => {
    const ids = new Set(Array.from({ length: 20 }, () => generate().id));
    expect(ids.size).toBe(20);
  });

  it("makes all 12 forms, with numbers from 0 to 20 and the right answer", () => {
    const forms = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const problem = generate();
      const equation = problem.question.content.match(/\$(.+)\$/)![1];
      const [left, right] = equation.replace("?", `${getAnswer(problem)}`).split(" = ");
      expect(valueOf(left), equation).toBe(valueOf(right));
      for (const n of `${left} ${right}`.match(/\d+/g)!) expect(Number(n)).toBeLessThanOrEqual(20);
      forms.add(equation.replace(/\d+/g, "n"));
    }
    const sides = ["+", "-"].flatMap((sign) => [
      [`? ${sign} n`, "n"],
      [`n ${sign} ?`, "n"],
      [`n ${sign} n`, "?"],
    ]);
    const expected = sides.flatMap(([sum, lone]) => [`${sum} = ${lone}`, `${lone} = ${sum}`]);
    expect([...forms].sort()).toEqual(expected.sort());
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
