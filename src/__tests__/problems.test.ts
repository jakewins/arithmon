import { describe, expect, it } from "vitest";
import { gradeProblem, type Answer, type ProblemWidget } from "../game/data/problems";

const NUMERIC: ProblemWidget = {
  type: "numeric-input",
  options: { answers: [{ value: 12, status: "correct" }] },
};
const DUAL: ProblemWidget = {
  type: "dual-input",
  options: { labels: ["tens", "ones"], answers: [{ value: 1 }, { value: 7 }] },
};
const CHOICES = [
  { content: "$2 + 3$", correct: false },
  { content: "$2 + 4$", correct: true },
];
const RADIO: ProblemWidget = { type: "radio", options: { choices: CHOICES } };
const DROPDOWN: ProblemWidget = {
  type: "dropdown",
  options: { placeholder: "___", choices: CHOICES },
};
const COMPARISON: ProblemWidget = {
  type: "comparison",
  options: { left: "12", right: "7", answer: ">" },
};
const NUMBER_LINE: ProblemWidget = {
  type: "number-line",
  options: { range: [0, 20], step: 1, labelStep: 5, answer: 0 },
};

describe("gradeProblem", () => {
  it.each<{ widget: ProblemWidget; answer: Answer; correct: boolean; expected: Answer }>([
    { widget: NUMERIC, answer: 12, correct: true, expected: 12 },
    { widget: NUMERIC, answer: 21, correct: false, expected: 12 },
    { widget: NUMERIC, answer: NaN, correct: false, expected: 12 },
    { widget: DUAL, answer: [1, 7], correct: true, expected: [1, 7] },
    { widget: DUAL, answer: [7, 1], correct: false, expected: [1, 7] },
    { widget: DUAL, answer: [1, 8], correct: false, expected: [1, 7] },
    { widget: RADIO, answer: "$2 + 4$", correct: true, expected: "$2 + 4$" },
    { widget: RADIO, answer: "$2 + 3$", correct: false, expected: "$2 + 4$" },
    { widget: DROPDOWN, answer: "$2 + 4$", correct: true, expected: "$2 + 4$" },
    { widget: DROPDOWN, answer: "$2 + 3$", correct: false, expected: "$2 + 4$" },
    { widget: COMPARISON, answer: ">", correct: true, expected: ">" },
    { widget: COMPARISON, answer: "<", correct: false, expected: ">" },
    { widget: NUMBER_LINE, answer: 0, correct: true, expected: 0 },
    { widget: NUMBER_LINE, answer: 5, correct: false, expected: 0 },
  ])("$widget.type: $answer is $correct", ({ widget, answer, correct, expected }) => {
    const problem = {
      id: "p",
      standard: "X",
      variant: "add",
      question: { content: "", widgets: { "widget 1": widget } },
      hints: [],
    };
    expect(gradeProblem(problem, answer)).toEqual({ correct, expected });
  });
});
