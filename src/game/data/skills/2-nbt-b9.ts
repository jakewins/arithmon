/**
 * Procedural problem generator for 2.NBT.B.9:
 * "Explain why addition and subtraction strategies work, using place value and the properties of
 * operations." The game cannot grade a reason, so the child finds a step that is true, and the
 * last hint says why it is. The steps are known from the hints of other skills.
 */
import type { PerseusProblem, ProblemWidget, RadioWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

const MAX = 99;

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function tensOf(n: number): number {
  return n - (n % 10);
}

/** Such as `60 + 9`, with its value. */
interface Sum {
  text: string;
  value: number;
}

/** The question without its widget, and all that depends on it. */
interface Task {
  variant: string;
  text: string;
  hints: string[];
  /** A number to type or pick, or sums to pick from. */
  answer: number | RadioWidget;
  /** The likely ones. One off and ten off come after them. */
  mistakes?: number[];
}

/** Two different numbers from 11, neither round, with a sum up to 99. Half of them make a ten. */
function pickPair(): [number, number] {
  const wantsTen = Math.random() < 0.5;
  for (;;) {
    const [a, b] = [randInt(11, 77), randInt(11, 77)];
    const isFit = a + b <= MAX && a !== b && a % 10 > 0 && b % 10 > 0;
    if (isFit && (a % 10) + (b % 10) >= 10 === wantsTen) return [a, b];
  }
}

/**
 * The first sum is right. Each of the two parts is right in two of the four sums, so no sum stands
 * out. Null if two values are the same or one is out of range.
 */
function makeSumChoices(sums: Sum[]): RadioWidget | null {
  const values = new Set(sums.map(({ value }) => value));
  if (values.size < sums.length || Math.min(...values) < 0 || Math.max(...values) > MAX)
    return null;
  const choices = sums.map(({ text }, i) => ({ content: `$${text}$`, correct: i === 0 }));
  return { type: "radio", options: { choices: shuffle(choices) } };
}

/** `46 + 23` is `60 + 9`. */
function addTensFirst(): Task {
  const [a, b] = pickPair();
  const [tens, ones] = [tensOf(a) + tensOf(b), (a % 10) + (b % 10)];
  // Lost: the tens or ones of one number, or the new ten. Or there is a ten too many.
  const wrongTens = pick([tens + 10, tens + 10, tensOf(a), tensOf(b)]);
  const wrongOnes = pick([a % 10, b % 10, ...(ones > 10 ? [ones - 10, ones - 10] : [])]);
  const toSum = (left: number, right: number) => ({
    text: `${left} + ${right}`,
    value: left + right,
  });
  const answer = makeSumChoices([
    toSum(tens, ones),
    toSum(tens, wrongOnes),
    toSum(wrongTens, ones),
    toSum(wrongTens, wrongOnes),
  ]);
  if (!answer) return addTensFirst();
  return {
    variant: "tens_first",
    text: `Which is the same as $${a} + ${b}$?`,
    hints: [
      `Add the tens: $${tensOf(a)} + ${tensOf(b)}$.\nAdd the ones: $${a % 10} + ${b % 10}$.`,
      `$${tensOf(a)} + ${tensOf(b)} = ${tens}$.\n$${a % 10} + ${b % 10} = ${ones}$.`,
      `No tens or ones are lost,\nso $${a} + ${b} = ${tens} + ${ones}$.`,
    ],
    answer,
  };
}

/** `64 - 23` is `64 - 20 - 3`. */
function takeInParts(): Task {
  const [a, part] = pickPair();
  const total = a + part;
  const [tens, ones] = [tensOf(part), part % 10];
  // The tens taken for ones, or changed places with them.
  const [wrongFirst, wrongSecond] = pick([
    [tens / 10, ones],
    [ones * 10, tens / 10],
  ]);
  const toSum = (first: number, sign: "+" | "-", second: number) => ({
    text: `${total} - ${first} ${sign} ${second}`,
    value: total - first + (sign === "-" ? -second : second),
  });
  const answer = makeSumChoices([
    toSum(tens, "-", ones),
    toSum(tens, "+", ones),
    toSum(wrongFirst, "-", wrongSecond),
    toSum(wrongFirst, "+", wrongSecond),
  ]);
  if (!answer) return takeInParts();
  return {
    variant: "minus_in_parts",
    text: `Which is the same as $${total} - ${part}$?`,
    hints: [
      `$${part}$ is $${tens}$ and $${ones}$.\nYou must take away both.`,
      `First take away $${tens}$.\nThen take away $${ones}$ more.`,
      `$${tens}$ and $${ones}$ make $${part}$, so\n$${total} - ${part} = ${total} - ${tens} - ${ones}$.`,
    ],
    answer,
  };
}

/** `38 + 27 = 40 + ?` */
function makeRound(): Task {
  const step = pick([1, 1, 2, 2, 3]);
  const round = randInt(2, 8) * 10;
  // With fewer ones than the step, the child must open a ten too. Twice the step leaves the step,
  // so a hint would name the answer.
  const numbers = Array.from({ length: MAX - round }, (_, i) => i + 1);
  const second = pick(numbers.filter((n) => n > step && n % 10 >= step && n !== 2 * step));
  const [first, answer] = [round - step, second - step];
  return {
    variant: "round_ten",
    text: `$${first} + ${second} = ${round} + ?$`,
    hints: [
      `$${first}$ needs $${step}$ more to make $${round}$.`,
      `Take the $${step}$ from the $${second}$.\n$${second} - ${step} = ?$`,
      `$${second} - ${step} = ${answer}$.\nThe $${step}$ only moved over, so\n$${first} + ${second} = ${round} + ${answer}$.`,
    ],
    answer,
    // Only one number changed, or changed the wrong way.
    mistakes: shuffle([second, second + step]),
  };
}

/** `64 - 30 = 34`, so `64 - 29` is 1 more and `64 - 31` is 1 less. */
function useNearFact(): Task {
  const step = pick([1, 1, 2]);
  const takesLess = Math.random() < 0.6;
  const round = randInt(2, 8) * 10;
  // The answer stays in the same ten, so the last step is easy.
  const lefts = Array.from({ length: MAX - round - 4 }, (_, i) => i + 5);
  const left = pick(lefts.filter((n) => (takesLess ? n % 10 < 10 - step : n % 10 > step)));
  const total = round + left;
  const part = takesLess ? round - step : round + step;
  const answer = total - part;
  const [change, effect] = takesLess ? ["less", "more"] : ["more", "fewer"];
  return {
    variant: takesLess ? "near_fact_less" : "near_fact_more",
    text: `$${total} - ${round} = ${left}$.\nSo $${total} - ${part} = ?$`,
    hints: [
      `Look at $${round}$ and $${part}$.\nDo you take away more now,\nor less?`,
      `$${part}$ is $${step}$ ${change} than $${round}$.\nYou take away $${step}$ ${change},\nso $${step}$ ${effect} ${step === 1 ? "is" : "are"} left.`,
      `$${left} ${takesLess ? "+" : "-"} ${step} = ${answer}$,\nso $${total} - ${part} = ${answer}$.`,
    ],
    answer,
    // The wrong way, or no change.
    mistakes: shuffle([total - (takesLess ? round + step : round - step), left]),
  };
}

/** `52 - 17 = 35`, so `35 + 17 = 52`. */
function putBack(): Task {
  const [left, part] = pickPair();
  const total = left + part;
  return {
    variant: "put_back",
    text: `$${total} - ${part} = ${left}$.\nSo $${left} + ${part} = ?$`,
    hints: [
      `You took $${part}$ away from $${total}$.\n$${left}$ are left.`,
      `Now put the $${part}$ back.\nHow many are there again?`,
      `All $${total}$ are there again,\nso $${left} + ${part} = ${total}$.`,
    ],
    answer: total,
    mistakes: shuffle([left, total + part]),
  };
}

/** `35 + 17 = 52`, so `52 - 17 = 35`. */
function takeBack(): Task {
  const [left, part] = pickPair();
  const total = left + part;
  const sum = shuffle([left, part]).join(" + ");
  return {
    variant: "take_back",
    text: `$${sum} = ${total}$.\nSo $${total} - ${part} = ?$`,
    hints: [
      `$${total}$ is made of two parts:\n$${left}$ and $${part}$.`,
      `Take away the $${part}$.\nWhich part is left?`,
      `Only the $${left}$ is left,\nso $${total} - ${part} = ${left}$.`,
    ],
    answer: left,
    mistakes: shuffle([part, total]),
  };
}

let counter = 0;

export function generate(): PerseusProblem {
  const roll = Math.random();
  const makeTask =
    roll < 0.22
      ? addTensFirst
      : roll < 0.4
        ? takeInParts
        : roll < 0.65
          ? makeRound
          : roll < 0.8
            ? useNearFact
            : pick([putBack, takeBack]);
  const { variant, text, hints, answer, mistakes = [] } = makeTask();

  let widget: ProblemWidget;
  if (typeof answer !== "number") widget = answer;
  else if (Math.random() < 0.3) {
    const near = shuffle([answer - 1, answer + 1, answer - 10, answer + 10]);
    widget = makeRadioWidget(answer, 0, MAX, [...mistakes, ...near]);
  } else {
    widget = {
      type: "numeric-input",
      options: { answers: [{ value: answer, status: "correct" }] },
    };
  }
  const widgetKey = `${widget.type} 1`;

  return {
    id: `2-nbt-b9-gen-${++counter}`,
    standard: "2.NBT.B.9",
    variant,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
