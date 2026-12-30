/**
 * Procedural problem generator for 1.OA.B.3:
 * "Apply properties of operations as strategies to add and subtract"
 *
 * Only plus: the numbers of a minus fact cannot change places.
 */
import type { PerseusProblem, ProblemWidget, RadioWidget } from "../problems";
import { makeRadioWidget, pickWrongAnswers, shuffle } from "../radio-helpers";

const MAX = 20;

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  hints: string[];
  /** A number to type or pick, or sums to pick from. */
  answer: number | RadioWidget;
  mistakes?: number[];
}

/** Two different numbers with a sum up to 20. */
function pickPair(): [number, number] {
  const sum = randInt(6, MAX);
  const a = randInt(1, sum - 1);
  return a * 2 === sum ? pickPair() : [a, sum - a];
}

/** `8 + 3 = 11`, then the same numbers the other way with one of the three missing. */
function turnRound(): Task {
  const [a, b] = pickPair();
  const sum = a + b;
  const answer = pick([sum, sum, a, b]);
  const turned = [b, a, sum].map((n) => (n === answer ? "?" : n));
  const known = `$${a} + ${b} = ${sum}$`;
  return {
    variant: answer === sum ? "turn_round_sum" : "turn_round_part",
    text: `${known}.\nSo $${turned[0]} + ${turned[1]} = ${turned[2]}$`,
    hints: [
      "You can add in any order.",
      "The numbers are the same.\nWhich number is missing?",
      `${known}, so $${b} + ${a} = ${sum}$.\nThe missing number is $${answer}$.`,
    ],
    answer,
    mistakes: [a, b, sum, answer - 1, answer + 1],
  };
}

/** Three numbers in any order, with a pair that makes ten and the number that is left. */
function pickTen(): { numbers: number[]; pair: [number, number]; rest: number } {
  const p = randInt(1, 9);
  const pair: [number, number] = [p, 10 - p];
  const rest = randInt(1, 9);
  const numbers = [...pair];
  numbers.splice(randInt(0, 2), 0, rest);
  return { numbers, pair, rest };
}

/** `2 + 6 + 4 = 2 + ?`, where the last two make ten or less. */
function addLastTwo(): Task {
  const sum = Math.random() < 0.4 ? 10 : randInt(3, 9);
  const p = randInt(1, sum - 1);
  const q = sum - p;
  const first = randInt(1, 9);
  const isTen = sum === 10;
  return {
    variant: "add_last_two",
    text: `$${first} + ${p} + ${q} = ${first} + ?$`,
    hints: [
      `Both sides start with $${first}$.`,
      isTen ? "Which two numbers make 10?" : "Add the other two numbers.",
      `$${p} + ${q} = ${sum}$, so\n$${first} + ${p} + ${q} = ${first} + ${sum}$.`,
    ],
    answer: sum,
    mistakes: [first + p, first + p + q, p, q],
  };
}

/** `5 + 7 + 5 = 10 + ?` or `5 + 7 + 5 = ?` */
function makeTen(): Task {
  const { numbers, pair, rest } = pickTen();
  const sum = numbers.join(" + ");
  const isTotal = Math.random() < 0.5;
  const total = 10 + rest;
  return {
    variant: isTotal ? "make_ten_total" : "make_ten_rest",
    text: isTotal ? `$${sum} = ?$` : `$${sum} = 10 + ?$`,
    hints: [
      "You can add in any order.",
      "Which two numbers make 10?",
      `$${pair[0]} + ${pair[1]} = 10$, so\n$${sum} = 10 + ${rest}$.${isTotal ? `\n$10 + ${rest} = ${total}$.` : ""}`,
    ],
    answer: isTotal ? total : rest,
    mistakes: isTotal
      ? [rest + pair[0], rest + pair[1], 10, total - 1, total + 1]
      : [...pair, total, rest - 1, rest + 1],
  };
}

/** A sum with this total, with one of the numbers in it. */
function sumWith(total: number, numbers: number[]): string {
  const n = pick(numbers.filter((number) => number < total));
  return `$${shuffle([n, total - n]).join(" + ")}$`;
}

/** Sums to pick from. The right one is `right`; the others have another total, over `min`. */
function makeSumChoices(
  right: string,
  total: number,
  min: number,
  mistakes: number[],
  wrongSum: (total: number) => string,
): RadioWidget {
  const wrong = pickWrongAnswers(total, min + 1, MAX, mistakes).map(wrongSum);
  const choices = [right, ...wrong].map((content) => ({ content, correct: content === right }));
  return { type: "radio", options: { choices: shuffle(choices) } };
}

function sameAsTwo(): Task {
  const [a, b] = pickPair();
  const total = a + b;
  const near = shuffle([total - 1, total + 1, total - 2, total + 2]);
  return {
    variant: "same_sum_two",
    text: `Which is the same as $${a} + ${b}$?`,
    hints: [
      "You can add in any order.",
      `Look for $${a}$ and $${b}$.`,
      `$${a} + ${b} = ${total}$ and\n$${b} + ${a} = ${total}$.`,
    ],
    answer: makeSumChoices(`$${b} + ${a}$`, total, Math.min(a, b), near, (sum) =>
      sumWith(sum, [a, b]),
    ),
  };
}

function sameAsThree(): Task {
  const { numbers, pair, rest } = pickTen();
  const sum = numbers.join(" + ");
  // Wrong sums have a 10 too, or only two of the numbers.
  const mistakes = shuffle([...pair.map((n) => 10 + n), ...pair.map((n) => rest + n)]);
  return {
    variant: "same_sum_three",
    text: `Which is the same as $${sum}$?`,
    hints: [
      "You can add in any order.",
      "Which two numbers make 10?",
      `$${pair[0]} + ${pair[1]} = 10$, so\n$${sum} = 10 + ${rest}$.`,
    ],
    answer: makeSumChoices(
      sumWith(10 + rest, [10]),
      10 + rest,
      Math.min(...numbers),
      mistakes,
      (wrong) => sumWith(wrong, wrong > 10 ? [10] : numbers),
    ),
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const makeTask = pick([turnRound, makeTen, addLastTwo, pick([sameAsTwo, sameAsThree])]);
  const { variant, text, hints, answer, mistakes } = makeTask();

  let widget: ProblemWidget;
  if (typeof answer !== "number") widget = answer;
  else if (Math.random() < 0.3) widget = makeRadioWidget(answer, 0, MAX, mistakes);
  else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
  }
  const widgetKey = `${widget.type} 1`;

  return {
    id: `1-oa-b3-gen-${++counter}`,
    standard: "1.OA.B.3",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
