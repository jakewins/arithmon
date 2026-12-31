/** Perseus-inspired problem format for math challenges. */

export interface ProblemAnswer {
  value: number;
  status: "correct";
}

export interface NumericInputWidget {
  type: "numeric-input";
  options: {
    answers: ProblemAnswer[];
  };
}

export interface RadioChoice {
  content: string;
  correct: boolean;
}

export interface RadioWidget {
  type: "radio";
  options: {
    choices: RadioChoice[];
  };
}

export interface MultiInputWidget {
  type: "multi-input";
  options: {
    /** Two or three boxes. More do not fit. */
    fields: { label: string; answer: number }[];
  };
}

export interface ComparisonWidget {
  type: "comparison";
  options: {
    left: string;
    right: string;
    answer: ">" | "=" | "<";
  };
}

export interface LineScale {
  range: [number, number];
  step: number;
  labelStep: number;
}

export interface NumberLineWidget {
  type: "number-line";
  options: LineScale & {
    /** Draws a jump from the start to the marker. The start is never the answer. */
    showsJump?: boolean;
    /** Where the marker starts. The left end if not given. */
    start?: number;
    answer: number;
  };
}

export interface DropdownChoice {
  content: string;
  correct: boolean;
}

export interface DropdownWidget {
  type: "dropdown";
  options: {
    placeholder: string;
    choices: DropdownChoice[];
  };
}

export type ProblemWidget =
  | NumericInputWidget
  | RadioWidget
  | MultiInputWidget
  | ComparisonWidget
  | NumberLineWidget
  | DropdownWidget;

export type ObjectShape = "star" | "gem" | "ball";

export type ObjectFigure =
  /** 1 to 20 objects in lines of 10, with a gap after 5. */
  | { type: "objects"; shape: ObjectShape; count: number }
  /** 1 to 5 rows and columns. */
  | { type: "array"; shape: ObjectShape; rows: number; columns: number };

/** A number line with a jump. The arrow shows where it lands. */
export type LineFigure = { type: "number-line"; jump: { from: number; to: number } } & LineScale;

/** A picture that the player needs for the answer. The question must say what it shows. */
export type ProblemFigure = ObjectFigure | LineFigure;

export interface PerseusProblem {
  id: string;
  /** The id of the skill: a standard, or a part of one. */
  standard: string;
  /** The kind of problem within the skill, such as `"add"`. Snake case, without the widget. */
  variant: string;
  question: {
    /** Markdown with $LaTeX$ and [[☃ widget-id]] placeholders */
    content: string;
    /** Drawn between the question and the widget. */
    figure?: ProblemFigure;
    widgets: Record<string, ProblemWidget>;
  };
  hints: { content: string }[];
}

/**
 * Text as the player sees it. A placeholder on its own line goes away, and one inside a
 * sentence becomes `___`. Markdown and LaTeX marks go away; `\$` is a real dollar sign.
 */
export function toDisplayText(markup: string): string {
  return markup
    .replace(/^[ \t]*\[\[☃[^\]]*\]\][ \t]*$/gm, "")
    .replace(/\[\[☃[^\]]*\]\]/g, "___")
    .replace(/\\\$|\*\*|[${}]/g, (mark) => (mark === "\\$" ? "$" : ""))
    .trim();
}

/** Puts no-break spaces in sums and in `3 tens`, so that no line ends inside them. */
export function keepSumsTogether(text: string): string {
  return text
    .replace(/(?<=[\d?_]) ([+\-=<>]) (?=[\d?_])/g, "\u00a0$1\u00a0")
    .replace(/(?<=\d) (?=(?:hundreds?|tens?|ones?)\b)/g, "\u00a0");
}

/** Radio and dropdown answers are the choice text; multi-input answers are all numbers. */
export type Answer = number | string | number[];

export interface GradeResult {
  correct: boolean;
  expected: Answer;
}

export function gradeProblem(problem: PerseusProblem, answer: Answer): GradeResult {
  const widget = Object.values(problem.question.widgets)[0];
  switch (widget.type) {
    case "numeric-input": {
      const expected = widget.options.answers.find((a) => a.status === "correct")?.value ?? 0;
      return { correct: answer === expected, expected };
    }
    case "multi-input": {
      const expected = widget.options.fields.map((field) => field.answer);
      const correct = Array.isArray(answer) && answer.join() === expected.join();
      return { correct, expected };
    }
    case "radio":
    case "dropdown": {
      const expected = widget.options.choices.find((c) => c.correct)?.content ?? "";
      return { correct: answer === expected, expected };
    }
    case "comparison":
    case "number-line": {
      const expected = widget.options.answer;
      return { correct: answer === expected, expected };
    }
  }
}
