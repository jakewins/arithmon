import { describe, expect, it } from "vitest";
import {
  gradeProblem,
  keepSumsTogether,
  toDisplayText,
  type Answer,
  type PerseusProblem,
  type ProblemWidget,
} from "../game/data/problems";
import { SKILL_NODES, type SkillNodeId } from "../game/skilltree";
import {
  different,
  falseStatements,
  solveShown,
  textFaults,
  toShownProblem,
  valueOf,
} from "./_shownProblem";
import { fontCharacters } from "./_fontCharacters";

const NUMERIC: ProblemWidget = {
  type: "numeric-input",
  options: { answers: [{ value: 12, status: "correct" }] },
};
const TWO_BOXES: ProblemWidget = {
  type: "multi-input",
  options: {
    fields: [
      { label: "tens", answer: 1 },
      { label: "ones", answer: 7 },
    ],
  },
};
const THREE_BOXES: ProblemWidget = {
  type: "multi-input",
  options: {
    fields: [
      { label: "hundreds", answer: 7 },
      { label: "tens", answer: 0 },
      { label: "ones", answer: 6 },
    ],
  },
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
    { widget: TWO_BOXES, answer: [1, 7], correct: true, expected: [1, 7] },
    { widget: TWO_BOXES, answer: [7, 1], correct: false, expected: [1, 7] },
    { widget: TWO_BOXES, answer: [1, 8], correct: false, expected: [1, 7] },
    { widget: TWO_BOXES, answer: 17, correct: false, expected: [1, 7] },
    { widget: THREE_BOXES, answer: [7, 0, 6], correct: true, expected: [7, 0, 6] },
    { widget: THREE_BOXES, answer: [7, 6], correct: false, expected: [7, 0, 6] },
    { widget: THREE_BOXES, answer: [7, 0, 5], correct: false, expected: [7, 0, 6] },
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

describe("toDisplayText", () => {
  it.each([
    ["**What is $3 + 2$?**\n\n[[☃ numeric-input 1]]", "What is 3 + 2?"],
    ["**$96$ is [[☃ answer]] $42$.**", "96 is ___ 42."],
    ["$10$ + [[☃ answer]] = $12$", "10 + ___ = 12"],
    ["[[☃ answer]] + $2$ = $12$", "___ + 2 = 12"],
    ["$3$ tens $5$ ones", "3 tens 5 ones"],
    ["Is $6 = 6$ true?\n\n$$6 = 6$$\n\n[[☃ radio 1]]", "Is 6 = 6 true?\n\n6 = 6"],
    ["Mia has \\$5. $5 + ? = 9$", "Mia has $5. 5 + ? = 9"],
    ["$5 + {?} = 9$", "5 + ? = 9"],
  ])("%j shows as %j", (markup, shown) => {
    expect(toDisplayText(markup)).toBe(shown);
  });
});

/** The largest number that a question or its answer may have. */
const LARGEST_NUMBER: Record<SkillNodeId, number> = {
  "K.OA.A.5": 5,
  "K.OA.A.2": 10,
  "K.OA.A.3": 10,
  "K.OA.A.4": 10,
  "K.NBT.A.1": 19,
  "1.OA.A.1": 20,
  "1.OA.A.2": 20,
  "1.OA.B.3": 20,
  "1.OA.B.4": 20,
  "1.OA.C.5": 20,
  "1.OA.C.6": 20,
  "1.OA.D.7": 20,
  "1.OA.D.8": 20,
  "1.NBT.A.1": 120,
  "1.NBT.B.2": 99,
  "1.NBT.B.3": 99,
  "1.NBT.C.4": 99,
  "1.NBT.C.5": 99,
  "1.NBT.C.6": 90,
  "2.OA.A.1": 100,
  "2.OA.A.1-two-steps": 100,
  "2.OA.B.2": 20,
  "2.OA.C.3": 20,
  "2.OA.C.4": 25,
  "2.NBT.A.2": 1000,
  // 9099 for 999 is a wrong choice. All others are checked in `2-nbt-a1.test.ts`.
  "2.NBT.A.1": 9099,
  "2.NBT.A.3": 1000,
  "2.NBT.A.4": 999,
  "2.NBT.B.5": 100,
  "2.NBT.B.6": 200,
  "2.NBT.B.7": 999,
  "2.NBT.B.7-new-tens": 999,
  "2.NBT.B.8": 1000,
  "2.NBT.B.9": 99,
  "2.MD.B.5": 100,
  "2.MD.B.6": 100,
  "2.MD.C.8": 100,
};

/** Written as it is heard, seven hundred forty-two is 70042. */
const LARGEST_CHOICE: Partial<Record<SkillNodeId, number>> = { "2.NBT.A.3": 90099 };

const FONT = fontCharacters("public/assets/font/PressStart2P.ttf");

function shownFaults(problem: PerseusProblem, largest: number, largestChoice = largest): string[] {
  const widget = Object.values(problem.question.widgets)[0];
  const shown = toShownProblem(problem);
  const texts = [shown.question, ...shown.choices, ...shown.hints];
  const solved = solveShown(shown);
  const marked = toDisplayText([gradeProblem(problem, NaN).expected].flat().join(","));
  const numbers = `${shown.question} ${marked}`.match(/\d+/g) ?? [];
  const faults = texts.flatMap(textFaults).map((fault) => `shows "${fault}"`);

  if (solved !== marked) faults.push(`the answer is ${solved}, not ${marked}`);
  if (numbers.some((n) => Number(n) > largest)) faults.push(`a number is over ${largest}`);
  const values = shown.choices.filter((choice) => /\d/.test(choice)).map(valueOf);
  if (values.some((n) => n < 0 || n > largestChoice))
    faults.push(`a choice is not within ${largestChoice}`);
  // "5 + 7" is wrong for 12 as two equal groups, but has the same value.
  const distinct = shown.question.includes("equal groups") ? shown.choices : values;
  if (new Set<number | string>(distinct).size !== distinct.length)
    faults.push("two choices have the same value");
  for (const hint of shown.hints) {
    for (const text of falseStatements(hint, solved)) faults.push(`false hint: ${text}`);
  }
  for (const character of texts.join("").replace(/\s/g, "")) {
    if (!FONT.has(character)) faults.push(`"${character}" is not in the font`);
  }
  if (widget.type === "dropdown" && widget.options.placeholder === "___") {
    if (shown.question.split("___").length !== 2) faults.push("no gap in the sentence");
  }
  return faults;
}

describe("keepSumsTogether", () => {
  const space = "\u00a0";

  it.each([
    ["Show 18 - 12 on it", `Show 18${space}-${space}12 on it`],
    ["10 = ? + 3, or ___ + 1", `10${space}=${space}?${space}+${space}3, or ___${space}+${space}1`],
    ["37 is ___ 37.", "37 is ___ 37."],
    ["Add 1 ten and 6 ones.", `Add 1${space}ten and 6${space}ones.`],
  ])("%s", (text, kept) => {
    expect(keepSumsTogether(text)).toBe(kept);
  });

  it("uses a space that the font has", () => {
    expect(FONT.has(space)).toBe(true);
  });
});

describe("shown text", () => {
  it.each(SKILL_NODES)("$id is clean and true", ({ id, generate }) => {
    const problems = Array.from({ length: 1000 }, () => ({ ...generate(), id: "" }));
    const faults = different(problems).flatMap((problem) =>
      shownFaults(problem, LARGEST_NUMBER[id], LARGEST_CHOICE[id]).map(
        (fault) => `${fault}: ${JSON.stringify(problem)}`,
      ),
    );
    expect(faults.slice(0, 3)).toEqual([]);
  });
});
