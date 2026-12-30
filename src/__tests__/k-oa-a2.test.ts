import { describe, expect, it } from "vitest";
import { generate } from "../game/data/skills/k-oa-a2";

function getAnswer(problem: ReturnType<typeof generate>): number {
  const widget = Object.values(problem.question.widgets)[0];
  if (widget.type === "radio") {
    const correct = widget.options.choices.find((c) => c.correct);
    return parseInt(correct!.content, 10);
  }
  if (widget.type === "numeric-input") return widget.options.answers[0].value;
  throw new Error(`Unexpected widget type: ${widget.type}`);
}

describe("K.OA.A.2 problem generator", () => {
  it("returns a valid PerseusProblem structure", () => {
    const problem = generate();
    expect(problem.id).toMatch(/^k-oa-a2-gen-\d+$/);
    expect(problem.standard).toBe("K.OA.A.2");
    expect(problem.hints.length).toBeGreaterThanOrEqual(1);

    const widget = Object.values(problem.question.widgets)[0];
    expect(["numeric-input", "radio"]).toContain(widget.type);
  });

  it("produces unique ids across calls", () => {
    const ids = new Set(Array.from({ length: 20 }, () => generate().id));
    expect(ids.size).toBe(20);
  });

  it("always produces operands where the answer is correct", () => {
    for (let i = 0; i < 1000; i++) {
      const problem = generate();
      const answer = getAnswer(problem);
      const content = problem.question.content;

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

  it("keeps addition sums within 10", () => {
    for (let i = 0; i < 1000; i++) {
      const problem = generate();
      const content = problem.question.content;
      const addMatch = content.match(/\$(\d+)\s*\+\s*(\d+)/);
      if (addMatch) {
        const a = parseInt(addMatch[1]);
        const b = parseInt(addMatch[2]);
        expect(a + b).toBeLessThanOrEqual(10);
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThanOrEqual(10);
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThanOrEqual(10);
      }
    }
  });

  it("keeps subtraction results non-negative", () => {
    for (let i = 0; i < 1000; i++) {
      const problem = generate();
      const content = problem.question.content;
      const subMatch = content.match(/\$(\d+)\s*-\s*(\d+)/);
      if (subMatch) {
        const a = parseInt(subMatch[1]);
        const b = parseInt(subMatch[2]);
        expect(a - b).toBeGreaterThanOrEqual(0);
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThanOrEqual(10);
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThanOrEqual(10);
      }
    }
  });

  it("has few zeros, on either side of plus, and all other pairs equally often", () => {
    const counts = new Map<string, number>();
    let zeros = 0;
    for (let i = 0; i < 5000; i++) {
      const [, a, sign, b] = generate().question.content.match(/(\d+) ([+-]) (\d+)/)!;
      const pair = `${a} ${sign} ${b}`;
      if (a === "0" || b === "0") zeros++;
      counts.set(pair, (counts.get(pair) ?? 0) + 1);
    }
    expect(zeros).toBeLessThanOrEqual(500);
    expect([...counts.keys()].some((pair) => pair.startsWith("0 +"))).toBe(true);
    expect([...counts.keys()].some((pair) => pair.endsWith("+ 0"))).toBe(true);
    for (const sign of ["+", "-"]) {
      const found = [...counts].filter(([pair]) => pair.includes(sign) && !/\b0\b/.test(pair));
      expect(found.length).toBe(sign === "+" ? 45 : 55);
      const sizes = found.map(([, count]) => count);
      expect(Math.max(...sizes)).toBeLessThan(5 * Math.min(...sizes));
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

  it("produces operands larger than 5", () => {
    let seenLargeOperand = false;
    for (let i = 0; i < 200; i++) {
      const content = generate().question.content;
      const match = content.match(/\$(\d+)\s*[+-]\s*(\d+)/);
      if (match) {
        const a = parseInt(match[1]);
        const b = parseInt(match[2]);
        if (a > 5 || b > 5) {
          seenLargeOperand = true;
          break;
        }
      }
    }
    expect(seenLargeOperand).toBe(true);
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
