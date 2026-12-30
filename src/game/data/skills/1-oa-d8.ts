/**
 * Procedural problem generator for 1.OA.D.8:
 * "Determine the unknown whole number in an addition or subtraction
 * equation relating three whole numbers."
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { differenceMistakes, makeRadioWidget, sumMistakes } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type Form =
  | "add_missing_second"
  | "add_missing_first"
  | "sub_missing_sub"
  | "sub_missing_min"
  | "add_missing_sum"
  | "sub_missing_diff";

interface Equation {
  display: string;
  answer: number;
  mistakes: number[];
  form: Form;
}

function generateEquation(): Equation {
  const form = pick<Form>([
    "add_missing_second",
    "add_missing_first",
    "sub_missing_sub",
    "sub_missing_min",
    "add_missing_sum",
    "sub_missing_diff",
  ]);

  switch (form) {
    case "add_missing_second": {
      // a + ? = c
      const c = randInt(2, 20);
      const a = randInt(0, c);
      const answer = c - a;
      return { display: `$${a} + ? = ${c}$`, answer, mistakes: differenceMistakes(c, a), form };
    }
    case "add_missing_first": {
      // ? + b = c
      const c = randInt(2, 20);
      const b = randInt(0, c);
      const answer = c - b;
      return { display: `$? + ${b} = ${c}$`, answer, mistakes: differenceMistakes(c, b), form };
    }
    case "sub_missing_sub": {
      // a - ? = c
      const a = randInt(2, 20);
      const c = randInt(0, a);
      const answer = a - c;
      return { display: `$${a} - ? = ${c}$`, answer, mistakes: differenceMistakes(a, c), form };
    }
    case "sub_missing_min": {
      // ? - b = c
      const b = randInt(1, 19);
      const c = randInt(0, 20 - b);
      const answer = b + c;
      return { display: `$? - ${b} = ${c}$`, answer, mistakes: sumMistakes(b, c), form };
    }
    case "add_missing_sum": {
      // a + b = ?
      const sum = randInt(2, 20);
      const a = randInt(0, sum);
      const b = sum - a;
      return { display: `$${a} + ${b} = ?$`, answer: sum, mistakes: sumMistakes(a, b), form };
    }
    case "sub_missing_diff": {
      // a - b = ?
      const a = randInt(2, 20);
      const b = randInt(0, a);
      const answer = a - b;
      return { display: `$${a} - ${b} = ?$`, answer, mistakes: differenceMistakes(a, b), form };
    }
  }
}

let counter = 0;

export function generate(): PerseusProblem {
  const eq = generateEquation();
  const id = `1-oa-d8-gen-${++counter}`;

  const useRadio = Math.random() < 0.3;
  let widget: ProblemWidget;
  let widgetKey: string;

  if (useRadio) {
    widget = makeRadioWidget(eq.answer, 0, 20, eq.mistakes);
    widgetKey = "radio 1";
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: eq.answer, status: "correct" }] },
    };
    widgetKey = "numeric-input 1";
  }

  return {
    id,
    standard: "1.OA.D.8",
    variant: eq.form,
    question: {
      content: `**Find the missing number:**\n\n${eq.display}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: [
      {
        content: `Cover the ? and think about what number makes both sides equal.`,
      },
      { content: `The missing number is **${eq.answer}**.` },
    ],
  };
}
