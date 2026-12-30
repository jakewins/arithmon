/**
 * Procedural problem generator for 2.NBT.A.3:
 * "Read and write numbers to 1000 using base-ten numerals, number names, and expanded form"
 */
import { numberWords } from "../number-words";
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(from: readonly T[]): T {
  return from[randInt(0, from.length - 1)];
}

/** Often with a 0 for the tens or the ones, because that is where the mistakes are. */
function pickThreeDigits(): number {
  const hundreds = 100 * randInt(1, 9);
  const roll = Math.random();
  if (roll < 0.25) return hundreds + randInt(1, 9);
  if (roll < 0.35) return hundreds + 10 * randInt(1, 9);
  return hundreds + 10 * randInt(1, 9) + randInt(1, 9);
}

/** Also numbers with a teen, which sound like tens: 413 and 430. */
function pickNumberToRead(): number {
  const roll = Math.random();
  if (roll < 0.03) return 1000;
  if (roll < 0.07) return 100 * randInt(1, 9);
  if (roll < 0.15) return randInt(13, 99);
  if (roll < 0.35) return 100 * randInt(1, 9) + randInt(10, 19);
  return pickThreeDigits();
}

/** 300, 40 and 5 for 345. */
function partsOf(n: number): number[] {
  const [hundreds, tens, ones] = [
    Math.floor(n / 100) * 100,
    Math.floor((n % 100) / 10) * 10,
    n % 10,
  ];
  return [hundreds, tens, ones].filter(Boolean);
}

function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

/** The value of a part in words: "$3$ hundreds" for 300. */
function inUnits(part: number): string {
  if (part >= 100) return count(part / 100, "hundred");
  return part >= 10 ? count(part / 10, "ten") : count(part, "one");
}

function capitalize(text: string): string {
  return text[0].toUpperCase() + text.slice(1);
}

/** "No tens: put a 0 there." for each 0 of a number with three digits. */
function zeroLines(n: number): string[] {
  return [
    ...(n >= 100 && n % 100 < 10 ? ["No tens: put a $0$ there."] : []),
    ...(n % 10 === 0 ? ["No ones: put a $0$ there."] : []),
  ];
}

/** Likely mistakes for a number that is read or added up, the most likely first. */
function mistakesFor(n: number): number[] {
  const rest = n % 100;
  const [hundreds, tens, ones] = [Math.floor(n / 100), Math.floor(rest / 10), rest % 10];
  const near = shuffle([n - 100, n + 100, n - 10, n + 10]);
  // Thirteen and thirty sound alike.
  const alike = tens === 1 && ones > 2 ? ones * 10 : tens > 2 && !ones ? 10 + tens : undefined;
  const heard = alike ? [hundreds * 100 + alike] : [];
  if (n < 100) return [...heard, ones * 10 + tens, ...near];
  return [
    // As it is heard: 7006 for seven hundred six.
    ...(rest && n < 1000 ? [Number(`${hundreds}00${rest}`)] : []),
    // Without the 0: 76.
    ...(rest && (!tens || !ones) ? [Number(`${hundreds}${tens || ""}${ones || ""}`)] : []),
    ...heard,
    // Two digits swapped: 760.
    ...shuffle([hundreds * 100 + ones * 10 + tens, tens * 100 + hundreds * 10 + ones]),
    ...near,
  ];
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  widget?: ProblemWidget;
}

/** Of a number, that is read or added up. What he hears can have up to five digits. */
function makeChoices(answer: number): ProblemWidget {
  return makeRadioWidget(answer, 10, 90099, mistakesFor(answer));
}

/** How to read the words after "hundred", or a number under 100. */
function readRest(rest: number): string {
  const words = capitalize(numberWords(rest));
  if (rest <= 10) return `${words} is $${rest}$.`;
  if (rest % 10 === 0) return `${words} is ${count(rest / 10, "ten")}.`;
  return `${words} is $${Math.floor(rest / 10) * 10}$ and $${rest % 10}$.`;
}

function readingHints(n: number): string[] {
  const answer = `The answer is $${n}$.`;
  if (n === 1000)
    return [
      "It comes after $999$.",
      "Write a $1$.\nThen put three zeros.",
      `One thousand is $1000$.\n${answer}`,
    ];
  const [hundreds, rest] = [Math.floor(n / 100), n % 100];
  if (!hundreds) {
    const isTeen = n < 20;
    const [ten, ones] = [n - (n % 10), n % 10];
    const start = isTeen
      ? 'The end "teen" means\nten and more.'
      : `The "ty" in ${numberWords(ten)}\nmeans tens.`;
    const last = ones ? `$${ten} + ${ones} = ${n}$.` : `${count(ten / 10, "ten")} is $${n}$.`;
    return [start, readRest(n), `${last}\n${answer}`];
  }
  const first = `${numberWords(hundreds)} hundred`;
  if (!rest)
    return [
      `Read the first word:\n${numberWords(hundreds)}.\nThat is ${count(hundreds, "hundred")}.`,
      "There are no tens\nand no ones,\nso put two zeros.",
      `${capitalize(first)} is $${n}$.\n${answer}`,
    ];
  return [
    `Read one part at a time:\n${first}\n${numberWords(rest)}`,
    [`${capitalize(first)} is $${hundreds * 100}$.`, readRest(rest), ...zeroLines(n)].join("\n"),
    `$${hundreds * 100} + ${rest} = ${n}$.\n${answer}`,
  ];
}

function makeRead(): Task {
  const answer = pickNumberToRead();
  const isChoice = Math.random() < 0.45;
  return {
    variant: isChoice ? "words_choose" : "words_write",
    text: `${isChoice ? "Which number is this?" : "Write with digits:"}\n${numberWords(answer)}`,
    answer,
    hints: readingHints(answer),
    widget: isChoice ? makeChoices(answer) : undefined,
  };
}

/** `300 + 40 + 5 = ?`, sometimes with the parts in another order. */
function makeAdd(): Task {
  const answer = pickThreeDigits();
  const parts = partsOf(answer);
  const shown = Math.random() < 0.3 ? shuffle([...parts]) : parts;
  const units = parts.map(inUnits);
  const last = units.pop();
  return {
    variant: "add_parts",
    text: `$${shown.join(" + ")} = ?$`,
    answer,
    hints: [
      "How many hundreds, tens\nand ones are there?",
      [`${units.join(",\n")}\nand ${last}.`, ...zeroLines(answer)].join("\n"),
      `$${parts.join(" + ")} = ${answer}$.\nThe answer is $${answer}$.`,
    ],
    widget: Math.random() < 0.3 ? makeChoices(answer) : undefined,
  };
}

/** `582 = 500 + ? + 2`. */
function makeMissing(): Task {
  const n = pickThreeDigits();
  const parts = partsOf(n);
  const answer = pick(parts);
  const unit = answer >= 100 ? 100 : answer >= 10 ? 10 : 1;
  const others = parts.filter((part) => part !== answer);
  const digit = answer / unit;
  // The digit alone, the wrong unit, or another part of the number.
  const mistakes = [
    ...shuffle([digit, digit * 10, digit * 100, n % (unit * 10)]),
    ...shuffle([answer - unit, answer + unit, answer + 2 * unit]),
  ];
  const units = { 1: "ones", 10: "tens", 100: "hundreds" }[unit];
  return {
    variant: "missing_part",
    text: `$${n} = ${parts.map((part) => (part === answer ? "?" : part)).join(" + ")}$`,
    answer,
    hints: [
      `Look at the digits of $${n}$:\nhundreds, tens, ones.`,
      `${others.map((part) => `$${part}$ is ${inUnits(part)}.`).join("\n")}\nThe ${units} are missing.`,
      `${inUnits(answer)} is $${answer}$.\nThe answer is $${answer}$.`,
    ],
    widget: Math.random() < 0.3 ? makeRadioWidget(answer, 1, 999, mistakes) : undefined,
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const makeTask = roll < 0.55 ? makeRead : roll < 0.8 ? makeAdd : makeMissing;
  const { variant, text, answer, hints, widget } = makeTask();
  const shown: ProblemWidget = widget ?? {
    type: "numeric-input",
    options: { answers: [{ value: answer, status: "correct" }] },
  };
  const widgetKey = `${shown.type} 1`;

  return {
    id: `2-nbt-a3-gen-${++counter}`,
    standard: "2.NBT.A.3",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: shown },
    },
    hints: hints.map((content) => ({ content })),
  };
}
