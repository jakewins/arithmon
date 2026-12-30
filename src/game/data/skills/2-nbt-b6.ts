/**
 * Procedural problem generator for 2.NBT.B.6:
 * "Add up to four two-digit numbers using strategies based on place value and properties of
 * operations." In most problems two numbers have ones that make ten, so a clever order pays off.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";
import { digitOf, randInt } from "./2-nbt-b7";
import { makeHundred } from "./2-nbt-b7-new-tens";

const MAX = 99;
/** Only with two pairs that make tens. */
const MAX_TWO_PAIRS = 190;

interface Task {
  variant: string;
  /** In the order of the question. The hints name them in the same order. */
  numbers: number[];
  hints: string[];
}

function sumOf(numbers: number[]): number {
  return numbers.reduce((sum, n) => sum + n, 0);
}

function onesOf(n: number): number {
  return digitOf(n, 1);
}

function tensOf(n: number): number {
  return n - onesOf(n);
}

/** Two numbers with ones that make ten, such as 25 and 15. */
function pickPair(maxTens: number): [number, number] {
  const ones = randInt(1, 9);
  return [randInt(1, maxTens) * 10 + ones, randInt(1, maxTens) * 10 + 10 - ones];
}

/** How many pairs have ones that make ten. */
function countPairs(numbers: number[]): number {
  return numbers.reduce(
    (count, a, i) =>
      count +
      numbers.slice(i + 1).filter((b) => onesOf(a) > 0 && onesOf(a) + onesOf(b) === 10).length,
    0,
  );
}

function findPair([a, b]: number[]): string[] {
  const tens = tensOf(a) + tensOf(b);
  return [
    "You can add in any order.\nLook for ones that make $10$.",
    `$${onesOf(a)}$ and $${onesOf(b)}$ make $10$.\nSo first add these two:\n$${a} + ${b}$.`,
    `$${tensOf(a)} + ${tensOf(b)} = ${tens}$.\nThe ones make $10$ more:\n$${tens} + 10 = ${tens + 10}$.`,
  ];
}

/** Two numbers make a round one, and the third is easy to add to it. */
function makeThreeWithPair(): Task {
  for (;;) {
    const third = randInt(11, 60);
    const numbers = shuffle([...pickPair(5), third]);
    const pair = numbers.filter((n) => n !== third);
    const [round, sum] = [sumOf(pair), sumOf(numbers)];
    if (sum > MAX || countPairs(numbers) !== 1) continue;
    return {
      variant: "three_with_pair",
      numbers,
      hints: [
        ...findPair(pair),
        `$${pair.join(" + ")} = ${round}$.\nNow add $${third}$:\n$${round} + ${third}$.`,
        `$${round} + ${third} = ${sum}$.\nThe answer is $${sum}$.`,
      ],
    };
  }
}

/** First all tens, then all ones. */
function makeThree(): Task {
  for (;;) {
    const numbers = [randInt(11, 60), randInt(11, 60), randInt(11, 60)];
    const ones = numbers.map(onesOf).filter(Boolean);
    const [tens, allOnes, sum] = [sumOf(numbers.map(tensOf)), sumOf(ones), sumOf(numbers)];
    // At most one new ten.
    const isEasy = sum <= MAX && allOnes < 20 && ones.length > 1;
    if (!isEasy || countPairs(numbers) > 0) continue;
    return {
      variant: "three",
      numbers,
      hints: [
        `Add the tens first:\n$${numbers.map(tensOf).join(" + ")}$.`,
        `$${numbers.map(tensOf).join(" + ")} = ${tens}$.\nNow add the ones:\n$${ones.join(" + ")}$.`,
        `$${ones.join(" + ")} = ${allOnes}$.\nNow add both:\n$${tens} + ${allOnes}$.`,
        `$${tens} + ${allOnes} = ${sum}$.\nThe answer is $${sum}$.`,
      ],
    };
  }
}

/** The other two make a round number too if `hasTwoPairs`. */
function makeFour(hasTwoPairs: boolean): Task {
  for (;;) {
    const first = pickPair(4);
    const second = hasTwoPairs ? pickPair(4) : [randInt(11, 40), randInt(11, 40)];
    const numbers = shuffle([...first, ...second]);
    const pair = numbers.filter((n) => first.includes(n));
    const others = numbers.filter((n) => !first.includes(n));
    const [round, rest, sum] = [sumOf(pair), sumOf(others), sumOf(numbers)];
    const isEasy = sumOf(others.map(onesOf)) < 10 && sum <= MAX;
    if (hasTwoPairs ? sum > MAX_TWO_PAIRS : !isEasy) continue;
    if (countPairs(numbers) !== (hasTwoPairs ? 2 : 1)) continue;
    const makeTen = `\n$${onesOf(others[0])}$ and $${onesOf(others[1])}$ make $10$ too.`;
    return {
      variant: hasTwoPairs ? "four_with_two_pairs" : "four_with_pair",
      numbers,
      hints: [
        ...findPair(pair),
        `$${pair.join(" + ")} = ${round}$.\nNow add the other two:\n$${others.join(" + ")}$.${hasTwoPairs ? makeTen : ""}`,
        `$${others.join(" + ")} = ${rest}$.\nNow add both:\n$${round} + ${rest}$.`,
        ...(sum > MAX ? makeHundred(round / 10, rest / 10, sum) : []),
        `$${round} + ${rest} = ${sum}$.\nThe answer is $${sum}$.`,
      ],
    };
  }
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const { variant, numbers, hints } =
    roll < 0.55 ? makeThreeWithPair() : roll < 0.8 ? makeThree() : makeFour(roll > 0.95);
  const answer = sumOf(numbers);
  const sum = numbers.join(" + ");
  const text = Math.random() < 0.5 ? `$${sum} = ?$` : `What is $${sum}$?`;

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  // A new ten forgotten, or a number left out.
  const mistakes = [
    ...(sumOf(numbers.map(onesOf)) >= 10 ? [answer - 10] : []),
    ...shuffle(numbers.map((n) => answer - n)),
    answer + 10,
  ];
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 11, 200, mistakes)
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-nbt-b6-gen-${++counter}`,
    standard: "2.NBT.B.6",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
