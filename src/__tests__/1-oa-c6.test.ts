import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/1-oa-c6";
import { different } from "./_shownProblem";

function getAnswer(problem: ReturnType<typeof generate>): number {
  const widget = Object.values(problem.question.widgets)[0];
  if (widget.type === "radio") {
    const correct = widget.options.choices.find((c) => c.correct);
    return parseInt(correct!.content, 10);
  }
  if (widget.type === "numeric-input") return widget.options.answers[0].value;
  if (widget.type === "number-line") return widget.options.answer;
  throw new Error(`Unexpected widget type: ${widget.type}`);
}

/** Each different question with its hints once. The order of the choices does not count. */
const DIFFERENT = different(
  Array.from({ length: 20_000 }, () => {
    const problem = generate();
    return {
      content: problem.question.content,
      hints: problem.hints.map((hint) => hint.content.replace(/\$/g, "")),
      type: Object.values(problem.question.widgets)[0].type,
      answer: getAnswer(problem),
    };
  }),
);

describe("1.OA.C.6 problem generator", () => {
  it("returns a valid PerseusProblem structure", () => {
    const problem = generate();
    expect(problem.id).toMatch(/^1-oa-c6-gen-\d+$/);
    expect(problem.standard).toBe("1.OA.C.6");
    expect(problem.hints.length).toBeGreaterThanOrEqual(1);

    const widget = Object.values(problem.question.widgets)[0];
    expect(["numeric-input", "radio", "number-line"]).toContain(widget.type);
  });

  it("produces unique ids across calls", () => {
    const ids = new Set(Array.from({ length: 20 }, () => generate().id));
    expect(ids.size).toBe(20);
  });

  it("always produces operands where the answer is correct", () => {
    for (const { content, answer } of DIFFERENT) {
      const addMatch = content.match(/\$(\d+)\s*\+\s*(\d+)/);
      const subMatch = content.match(/\$(\d+)\s*-\s*(\d+)/);

      if (addMatch) {
        const a = parseInt(addMatch[1]);
        const b = parseInt(addMatch[2]);
        expect(answer).toBe(a + b);
      } else if (subMatch) {
        const a = parseInt(subMatch[1]);
        const b = parseInt(subMatch[2]);
        expect(answer).toBe(a - b);
      } else {
        throw new Error(`Could not parse operation from: ${content}`);
      }
    }
  });

  it("keeps addition sums within 20", () => {
    for (const { content } of DIFFERENT) {
      const addMatch = content.match(/\$(\d+)\s*\+\s*(\d+)/);
      if (addMatch) {
        const a = parseInt(addMatch[1]);
        const b = parseInt(addMatch[2]);
        expect(a + b).toBeLessThanOrEqual(20);
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThanOrEqual(19);
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThanOrEqual(20);
      }
    }
  });

  it("keeps subtraction results non-negative", () => {
    for (const { content } of DIFFERENT) {
      const subMatch = content.match(/\$(\d+)\s*-\s*(\d+)/);
      if (subMatch) {
        const a = parseInt(subMatch[1]);
        const b = parseInt(subMatch[2]);
        expect(a - b).toBeGreaterThanOrEqual(0);
        expect(a).toBeGreaterThanOrEqual(2);
        expect(a).toBeLessThanOrEqual(20);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(b).toBeLessThanOrEqual(20);
      }
    }
  });

  it("produces both addition and subtraction problems", () => {
    const ops = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const content = generate().question.content;
      if (content.includes("+")) ops.add("add");
      if (content.includes("-")) ops.add("sub");
    }
    expect(ops.has("add")).toBe(true);
    expect(ops.has("sub")).toBe(true);
  });

  it("produces operands larger than 10", () => {
    let seenLargeOperand = false;
    for (let i = 0; i < 200; i++) {
      const content = generate().question.content;
      const match = content.match(/\$(\d+)\s*[+-]\s*(\d+)/);
      if (match) {
        const a = parseInt(match[1]);
        const b = parseInt(match[2]);
        if (a > 10 || b > 10) {
          seenLargeOperand = true;
          break;
        }
      }
    }
    expect(seenLargeOperand).toBe(true);
  });

  it("produces numeric-input, radio, and number-line widget types", () => {
    const types = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const widget = Object.values(generate().question.widgets)[0];
      types.add(widget.type);
    }
    expect(types.has("numeric-input")).toBe(true);
    expect(types.has("radio")).toBe(true);
    expect(types.has("number-line")).toBe(true);
  });

  it("number-line widgets have correct range and step", () => {
    for (let i = 0; i < 200; i++) {
      const problem = generate();
      const widget = Object.values(problem.question.widgets)[0];
      if (widget.type === "number-line") {
        expect(widget.options.range).toEqual([0, 20]);
        expect(widget.options.step).toBe(1);
        expect(widget.options.labelStep).toBe(5);
        expect(widget.options.answer).toBeGreaterThanOrEqual(0);
        expect(widget.options.answer).toBeLessThanOrEqual(20);
      }
    }
  });

  it("number-line problems mention 'number line' in the question", () => {
    for (let i = 0; i < 200; i++) {
      const problem = generate();
      const widget = Object.values(problem.question.widgets)[0];
      if (widget.type === "number-line") {
        expect(problem.question.content.toLowerCase()).toContain("number line");
      }
    }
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

  it("never asks for 0 on the number line, where the marker starts", () => {
    for (const { type, answer } of DIFFERENT) {
      if (type === "number-line") expect(answer).toBeGreaterThan(0);
    }
  });

  it("gives the make-a-ten hint only for sums over 10 of two numbers under 10", () => {
    const pairsWithHint = new Set<string>();
    for (const { content, hints } of DIFFERENT) {
      const [a, sign, b] = content.match(/(\d+) ([+-]) (\d+)/)!.slice(1);
      const makesTen = Number(a) < 10 && Number(b) < 10 && Number(a) + Number(b) > 10;
      const text = hints.join("\n");
      const match = text.match(
        /^(\d+) needs (\d+) more to make 10\.\n(\d+) \+ (\d+) = 10\.\nYou still have (\d+) of the (\d+) to add\.\n10 \+ (\d+) = (\d+), so (\d+) \+ (\d+) = (\d+)\.$/,
      );
      expect(match !== null, text).toBe(sign === "+" && makesTen);
      if (!match) continue;
      const [x, y] = [Number(a), Number(b)];
      const [big, small] = [Math.max(x, y), Math.min(x, y)];
      const [toTen, rest] = [10 - big, big + small - 10];
      const expected = [big, toTen, big, toTen, rest, small, rest, x + y, x, y, x + y];
      expect(match.slice(1).map(Number)).toEqual(expected);
      pairsWithHint.add(`${a}+${b}`);
    }
    expect(pairsWithHint.size).toBe(36);
  });
});
