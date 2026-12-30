/**
 * Procedural problem generator for 2.NBT.A.1:
 * "Understand that the three digits of a three-digit number represent amounts of hundreds, tens,
 * and ones; e.g., 706 equals 7 hundreds, 0 tens, and 6 ones"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

/** Many numbers have a 0, because that is where the mistakes are. */
const ZERO_SHARE = 0.4;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Hundreds, tens and ones. */
type Digits = [number, number, number];

function pickDigits(): Digits {
  const hundreds = randInt(1, 9);
  const [tens, ones] = [randInt(1, 9), randInt(1, 9)];
  if (Math.random() >= ZERO_SHARE) return [hundreds, tens, ones];
  const roll = Math.random();
  if (roll < 0.1) return [hundreds, 0, 0];
  return roll < 0.65 ? [hundreds, 0, ones] : [hundreds, tens, 0];
}

/** `count(1, "ten")` gives "$1$ ten". */
function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

function toNumber([hundreds, tens, ones]: Digits): number {
  return hundreds * 100 + tens * 10 + ones;
}

/** "$700 + 6$" for 706. */
function toSum([hundreds, tens, ones]: Digits): string {
  return `$${[hundreds * 100, tens * 10, ones].filter(Boolean).join(" + ")}$`;
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  widget?: ProblemWidget;
}

function typed(answer: number): ProblemWidget {
  return { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };
}

/** `706` into 7, 0 and 6. */
function makeSplit(): Task {
  const digits = pickDigits();
  const [hundreds, tens, ones] = digits;
  const n = toNumber(digits);
  const missing = [...(tens ? [] : ["no tens"]), ...(ones ? [] : ["no ones"])];
  const zeros =
    missing.length === 2
      ? "The zeros mean no tens\nand no ones."
      : missing.length === 1
        ? `The $0$ means ${missing[0]}.\n`
        : "";
  return {
    variant: "split",
    text: `How many hundreds, tens and ones in $${n}$?`,
    answer: n,
    hints: [
      "The first digit is hundreds.\nThen tens. Then ones.",
      missing.length === 2 ? zeros : `${zeros}$${n}$ is ${toSum(digits)}.`,
      `$${n}$ is ${count(hundreds, "hundred")},\n${count(tens, "ten")} and ${count(ones, "one")}.`,
    ],
    widget: {
      type: "multi-input",
      options: {
        fields: [
          { label: "hundreds", answer: hundreds },
          { label: "tens", answer: tens },
          { label: "ones", answer: ones },
        ],
      },
    },
  };
}

/** 7 hundreds and 6 ones into `706`. */
function makeBuild(): Task {
  const digits = pickDigits();
  const [hundreds, tens, ones] = digits;
  // `makeHundreds` asks for these.
  if (tens + ones === 0) return makeBuild();
  const n = toNumber(digits);
  // Half of the zeros are not named, so that he must see what is missing.
  const isShort = (tens === 0 || ones === 0) && Math.random() < 0.5;
  const parts = [count(hundreds, "hundred"), count(tens, "ten"), count(ones, "one")];
  const named = isShort ? parts.filter((_, i) => digits[i] > 0) : parts;
  const last = named.pop();
  const lines = [
    `${count(hundreds, "hundred")} is $${hundreds * 100}$.`,
    tens ? `${count(tens, "ten")} is $${tens * 10}$.` : "No tens: put a $0$ there.",
    ...(ones ? [] : ["No ones: put a $0$ there."]),
  ];
  // The 0 left out, the hundreds written out (7006 for 706), two digits swapped, or one digit wrong.
  const mistakes = [
    ...(tens && ones ? [] : [Number(digits.filter(Boolean).join(""))]),
    ...shuffle([
      hundreds * 1000 + tens * 10 + ones,
      toNumber([hundreds, ones, tens]),
      toNumber([ones, tens, hundreds]),
      toNumber([tens, hundreds, ones]),
    ]),
    ...shuffle([n - 100, n + 100, n - 10, n + 10].filter((other) => other < 1000)),
  ];
  return {
    variant: "build",
    text: `What number has ${named.join(", ")} and ${last}?`,
    answer: n,
    hints: [
      "Hundreds come first.\nThen tens. Then ones.",
      lines.join("\n"),
      `${toSum(digits).slice(0, -1)} = ${n}$.\nThe answer is $${n}$.`,
    ],
    widget: Math.random() < 0.5 ? makeRadioWidget(n, 10, 9999, mistakes) : undefined,
  };
}

function makeHundreds(): Task {
  if (Math.random() < 0.5) {
    const hundreds = randInt(1, 9);
    return {
      variant: "count_hundreds",
      text: `$${hundreds * 100}$ is how many hundreds?`,
      answer: hundreds,
      hints: [
        "The first digit is hundreds.\nThe zeros mean no tens\nand no ones.",
        `$${hundreds * 100}$ is ${count(hundreds, "hundred")}.\nThe answer is $${hundreds}$.`,
      ],
    };
  }
  const hundreds = randInt(2, 9);
  return {
    variant: "write_hundreds",
    text: `What number is ${count(hundreds, "hundred")}?`,
    answer: hundreds * 100,
    hints: [
      "$1$ hundred is $100$.",
      "There are no tens\nand no ones,\nso put two zeros.",
      `${count(hundreds, "hundred")} is $${hundreds * 100}$.\nThe answer is $${hundreds * 100}$.`,
    ],
  };
}

function makeBundle(): Task {
  return {
    variant: "ten_tens",
    text: "How many tens make $100$?",
    answer: 10,
    hints: [
      "Count by tens\nup to $100$.",
      "$5$ tens is $50$.\n$50$ and $50$ more is $100$.",
      "$10$ tens is $100$.\nThe answer is $10$.",
    ],
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const makeTask =
    roll < 0.4 ? makeSplit : roll < 0.8 ? makeBuild : roll < 0.965 ? makeHundreds : makeBundle;
  const { variant, text, answer, hints, widget = typed(answer) } = makeTask();
  const widgetKey = `${widget.type} 1`;

  return {
    id: `2-nbt-a1-gen-${++counter}`,
    standard: "2.NBT.A.1",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
