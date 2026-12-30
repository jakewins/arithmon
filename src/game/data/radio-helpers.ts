import type { RadioWidget, RadioChoice } from "./problems";

const WRONG_CHOICES = 3;
/** How far a filler may be from the answer. */
const NEAR = 5;

/** Fisher-Yates shuffle (in-place). */
export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Three different wrong answers from `min` to `max`, or fewer if the range is smaller. How many
 * are below the answer is random, so its place by size tells nothing. On each side, `mistakes`
 * come first, in their order, then near numbers.
 */
export function pickWrongAnswers(
  answer: number,
  min: number,
  max: number,
  mistakes: number[] = [],
): number[] {
  const [below, above] = [
    Math.min(WRONG_CHOICES, answer - min),
    Math.min(WRONG_CHOICES, max - answer),
  ];
  const fewestBelow = Math.max(0, WRONG_CHOICES - above);
  const mostBelow = Math.max(fewestBelow, below);
  const countBelow = fewestBelow + Math.floor(Math.random() * (mostBelow - fewestBelow + 1));

  const pickSide = (count: number, side: 1 | -1) => {
    const isOnSide = (n: number) => n >= min && n <= max && (n - answer) * side > 0;
    const near = Array.from({ length: NEAR }, (_, i) => answer + side * (i + 1));
    const ordered = new Set([...mistakes, ...shuffle(near)].filter(isOnSide));
    return [...ordered].slice(0, count);
  };
  return [...pickSide(countBelow, -1), ...pickSide(WRONG_CHOICES - countBelow, 1)];
}

/** The right answer among wrong ones, for a radio or a dropdown. */
export function makeNumberChoices(
  answer: number,
  min: number,
  max: number,
  mistakes?: number[],
): RadioChoice[] {
  return shuffle([
    { content: String(answer), correct: true },
    ...pickWrongAnswers(answer, min, max, mistakes).map((n) => ({
      content: String(n),
      correct: false,
    })),
  ]);
}

export function makeRadioWidget(
  answer: number,
  min: number,
  max: number,
  mistakes?: number[],
): RadioWidget {
  return { type: "radio", options: { choices: makeNumberChoices(answer, min, max, mistakes) } };
}

/** Likely wrong answers to a + b: lost the new ten, took away, or one off. */
export function sumMistakes(a: number, b: number): number[] {
  const sum = a + b;
  const hasNewTen = sum > 10 && (a % 10) + (b % 10) >= 10;
  return [...(hasNewTen ? [sum - 10] : []), Math.abs(a - b), sum - 1, sum + 1];
}

/** Likely wrong answers to a - b: forgot to take from the ten, added, or one off. */
export function differenceMistakes(a: number, b: number): number[] {
  const difference = a - b;
  const breaksTen = a > 10 && a % 10 < b % 10;
  return [...(breaksTen ? [difference + 10] : []), a + b, difference - 1, difference + 1];
}
