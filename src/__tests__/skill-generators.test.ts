import { describe, expect, it } from "vitest";
import {
  gradeProblem,
  type Answer,
  type PerseusProblem,
  type ProblemWidget,
} from "../game/data/problems";
import { LINE_W } from "../game/scenes/math/number-line";
import { SKILL_NODES } from "../game/skilltree";

const SAMPLES = 1000;

/** The answers that the generator marked as right. */
function markedAnswers(widget: ProblemWidget): Answer[] {
  switch (widget.type) {
    case "numeric-input":
      return widget.options.answers.map((answer) => answer.value);
    case "multi-input":
      return [widget.options.fields.map((field) => field.answer)];
    case "radio":
    case "dropdown":
      return widget.options.choices.filter((c) => c.correct).map((c) => c.content);
    case "comparison":
    case "number-line":
      return [widget.options.answer];
  }
}

function faultsIn(problem: PerseusProblem, standard: string): string[] {
  const faults: string[] = [];
  if (problem.standard !== standard) faults.push(`standard is ${problem.standard}`);
  if (!/^[a-z0-9]+(_[a-z0-9]+)*$/.test(problem.variant)) faults.push("variant is not snake case");

  const widgets = Object.values(problem.question.widgets);
  if (widgets.length !== 1) return [...faults, `${widgets.length} widgets`];
  const [widget] = widgets;
  const answers = markedAnswers(widget);
  if (answers.length !== 1) faults.push(`${answers.length} right answers`);
  if (!answers.every((answer) => gradeProblem(problem, answer).correct)) {
    faults.push("the marked answer grades as wrong");
  }
  if (widget.type === "radio" || widget.type === "dropdown") {
    const contents = widget.options.choices.map((c) => c.content);
    if (new Set(contents).size !== contents.length) faults.push("a choice is there twice");
    if (contents.length < 2) faults.push("fewer than two choices");
  }
  if (widget.type === "multi-input") {
    const count = widget.options.fields.length;
    if (count < 2 || count > 3) faults.push(`${count} boxes`);
  }
  if (widget.type === "number-line") {
    const { range, step, start = range[0], answer } = widget.options;
    const [min, max] = range;
    const isStop = (n: number) => n >= min && n <= max && (n - min) % step === 0;
    if (!isStop(answer)) faults.push("the number line has no stop at the answer");
    if (!isStop(start)) faults.push("the number line has no stop at the start");
    if ((LINE_W * step) / (max - min) < 8) faults.push("the stops are too close");
  }
  return faults;
}

// Covers every registered node, so a new skill needs no change here.
describe("skill generators", () => {
  it.each(SKILL_NODES)("$id makes valid problems", ({ id, generate }) => {
    // One `expect` for all samples keeps this quick.
    const faults = Array.from({ length: SAMPLES }, generate).flatMap((problem) =>
      faultsIn(problem, id).map((fault) => `${fault}: ${JSON.stringify(problem)}`),
    );
    expect(faults.slice(0, 3)).toEqual([]);
  });
});
