/**
 * Procedural problem generator for 2.MD.C.8:
 * "Solve word problems involving dollar bills, quarters, dimes, nickels, and pennies, using $ and ¢
 * symbols appropriately". A child may not know the coins, so each problem tells what they are worth.
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";
import { countUp, plusHints } from "./2-md-b5";
import { randInt } from "./2-nbt-b7";

interface Coin {
  one: string;
  many: string;
  worth: number;
}

const QUARTER: Coin = { one: "quarter", many: "quarters", worth: 25 };
const DIME: Coin = { one: "dime", many: "dimes", worth: 10 };
const NICKEL: Coin = { one: "nickel", many: "nickels", worth: 5 };
const PENNY: Coin = { one: "penny", many: "pennies", worth: 1 };

/** How many of one coin. */
interface Coins {
  coin: Coin;
  count: number;
}

/** Things with prices that a child can meet, in dollars. */
const GOODS: { name: string; price: [number, number] }[] = [
  { name: "a ball", price: [2, 9] },
  { name: "a kite", price: [4, 14] },
  { name: "a book", price: [3, 16] },
  { name: "a hat", price: [5, 18] },
  { name: "a toy car", price: [2, 12] },
  { name: "a game", price: [12, 45] },
];
/** In cents. */
const SMALL_GOODS: { name: string; price: [number, number] }[] = [
  { name: "a sticker", price: [3, 18] },
  { name: "a pencil", price: [6, 45] },
  { name: "an apple", price: [15, 48] },
];

interface Task {
  variant: string;
  text: string;
  answer: number;
  hints: string[];
  /** The likely ones. One ten off comes after them. */
  mistakes: number[];
}

function pick<T>(from: T[]): T {
  return from[Math.floor(Math.random() * from.length)];
}

function capitalize(text: string): string {
  return text[0].toUpperCase() + text.slice(1);
}

function nameOf({ coin, count }: Coins): string {
  return count === 1 ? coin.one : coin.many;
}

function worthOf({ coin, count }: Coins): number {
  return coin.worth * count;
}

function inCents(n: number): string {
  return `$${n}$ cent${n === 1 ? "" : "s"}`;
}

/** Counts by tens or fives, at most five numbers on a line. Quarters are added one by one. */
function countCoins({ coin, count }: Coins): string {
  const totals = Array.from({ length: count }, (_, i) => (i + 1) * coin.worth);
  if (coin === QUARTER)
    return totals
      .slice(1)
      .map((total) => `$${total - 25} + 25 = ${total}$.`)
      .join("\n");
  const [first, second] = [totals.slice(0, 5), totals.slice(5)];
  return `$${first.join(", ")}${second.length > 0 ? `$,\n$${second.join(", ")}` : ""}$.`;
}

/** What the coins of one kind are worth together. */
function tellWorth(start: "Begin with" | "Now", coins: Coins): string {
  const { coin, count } = coins;
  const name = `${start} the ${nameOf(coins)}`;
  if (count === 1) return `${name}.\nIt is ${inCents(coin.worth)}.`;
  if (coin === PENNY) return `${name}.\n$${count}$ pennies are ${inCents(count)}.`;
  if (coin === QUARTER) return `${name}.\n${countCoins(coins)}`;
  const way = `by ${coin === DIME ? "tens" : "fives"}:\n${countCoins(coins)}`;
  return start === "Now" ? `${name}, ${way}` : `Count the ${nameOf(coins)} ${way}`;
}

function makeCoins(variant: string, all: Coins[]): Task {
  const answer = all.reduce((sum, coins) => sum + worthOf(coins), 0);
  const have = all.map((coins) => `$${coins.count}$ ${nameOf(coins)}`).join("\nand ");
  const worths = all.map(({ coin }) => `A ${coin.one} is ${inCents(coin.worth)}.\n`).join("");
  const [first, second] = all;
  const hints = second
    ? [
        tellWorth("Begin with", first),
        `That is ${inCents(worthOf(first))}.\n${tellWorth("Now", second)}`,
        `$${worthOf(first)} + ${worthOf(second)} = ${answer}$.\nThe answer is $${answer}$.`,
      ]
    : [
        first.coin === QUARTER
          ? "Add them one by one.\nBegin with $25$ cents."
          : `Count by ${first.coin === DIME ? "tens" : "fives"},\nonce for each ${first.coin.one}.`,
        `${countCoins(first)}\nThe answer is $${answer}$.`,
      ];
  // Counted the coins, or mixed up a dime and a nickel.
  const swapped = all.map(({ coin, count }) => {
    const worth = coin === DIME ? 5 : coin === NICKEL ? 10 : coin.worth;
    return worth * count;
  });
  return {
    variant,
    text: `You have ${have}.\n${worths}How many cents is that?`,
    answer,
    hints,
    mistakes: [
      all.reduce((sum, { count }) => sum + count, 0),
      swapped.reduce((sum, worth) => sum + worth, 0),
    ],
  };
}

function makeOneCoin(): Task {
  const coin = pick([DIME, NICKEL]);
  return makeCoins("one_coin", [{ coin, count: randInt(2, Math.random() < 0.7 ? 5 : 9) }]);
}

function makeTwoCoins(): Task {
  const [big, small] = pick([
    [DIME, PENNY],
    [DIME, NICKEL],
    [NICKEL, PENNY],
  ]);
  return makeCoins("two_coins", [
    { coin: big, count: randInt(1, 5) },
    { coin: small, count: randInt(1, small === PENNY ? 5 : 4) },
  ]);
}

function makeQuarters(): Task {
  const other = pick([null, DIME, NICKEL, PENNY]);
  const quarters = { coin: QUARTER, count: randInt(other ? 1 : 2, 3) };
  return makeCoins(
    "quarters",
    other ? [quarters, { coin: other, count: randInt(1, other === DIME ? 2 : 4) }] : [quarters],
  );
}

function makeDollarsForBoth(): Task {
  const [first, second] = shuffle([...GOODS]);
  const [a, b] = [randInt(...first.price), randInt(...second.price)];
  const answer = a + b;
  const steps = plusHints(a, b);
  const last = steps.pop();
  return {
    variant: "dollars_for_both",
    text: `${capitalize(first.name)} costs \\$${a}.\n${capitalize(second.name)} costs \\$${b}.\nHow many dollars for both?`,
    answer,
    hints: [
      `The sign \\$ means dollars.\n$${a} + ${b} = ?$`,
      ...steps,
      `${last}\nThe answer is $${answer}$.`,
    ],
    mistakes: [answer - 10, Math.abs(a - b), a, b],
  };
}

/** The price and what is paid. The change is at least 2. */
function pickPrice(goods: typeof GOODS, payments: number[]): [string, number, number] {
  for (;;) {
    const { name, price } = pick(goods);
    const [cost, paid] = [randInt(...price), pick(payments)];
    if (paid - cost >= 2 && paid !== 2 * cost) return [name, cost, paid];
  }
}

function makeChange(isDollars: boolean): Task {
  const [name, cost, paid] = isDollars
    ? pickPrice(GOODS, [10, 10, 20, 20, 20, 50])
    : pickPrice(SMALL_GOODS, [10, 20, 50]);
  const answer = paid - cost;
  const unit = isDollars ? "dollars" : "cents";
  const [step, last] = countUp(cost, paid);
  const story = isDollars
    ? `costs \\$${cost}.\nYou pay with a \\$${paid} bill.`
    : `costs $${cost}$¢.\nYou pay with $${paid}$¢.`;
  return {
    variant: `${unit}_back`,
    text: `${capitalize(name)} ${story}\nHow many ${unit}\ndo you get back?`,
    answer,
    hints: [
      `The sign ${isDollars ? "\\$" : "¢"} means ${unit}.\n$${paid} - ${cost} = ?$`,
      step,
      `${last}\nThe answer is $${answer}$.`,
    ],
    mistakes: [paid + cost, cost, answer + 10],
  };
}

/** The shares add up to 1. */
const KINDS: [number, () => Task][] = [
  [0.3, makeOneCoin],
  [0.33, makeTwoCoins],
  [0.06, makeQuarters],
  [0.11, makeDollarsForBoth],
  [0.11, () => makeChange(true)],
  [0.09, () => makeChange(false)],
];

function makeTask(): Task {
  let roll = Math.random();
  const kind = KINDS.find(([share]) => (roll -= share) < 0) ?? KINDS[0];
  return kind[1]();
}

let counter = 0;

export function generate(): PerseusProblem {
  const { variant, text, answer, hints, mistakes } = makeTask();
  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const near = shuffle([answer - 10, answer + 10]);
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 1, 100, [...mistakes, ...near])
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-md-c8-gen-${++counter}`,
    standard: "2.MD.C.8",
    variant,
    question: {
      content: `${text}\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: hints.map((content) => ({ content })),
  };
}
