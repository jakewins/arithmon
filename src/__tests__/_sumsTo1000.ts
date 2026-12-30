/** What the two tests of 2.NBT.B.7 share. */
import type { PerseusProblem } from "../game/data/problems";
import {
  countLines,
  falseStatements,
  solveShown,
  textFaults,
  toShownProblem,
  type ShownProblem,
} from "./_shownProblem";

export interface Sum extends ShownProblem {
  variant: string;
  a: number;
  b: number;
  isPlus: boolean;
  answer: number;
  /** The places that make a new ten or hundred, or take one apart, as on paper. */
  carries: ("ten" | "hundred")[];
}

export function readSums(generate: () => PerseusProblem, count: number): Sum[] {
  return Array.from({ length: count }, () => {
    const problem = generate();
    const shown = toShownProblem(problem);
    const [, first, sign, second] = shown.question.match(/(\d+) ([+-]) (\d+)/)!;
    const [a, b, isPlus] = [Number(first), Number(second), sign === "+"];
    const overflows = (size: number) =>
      isPlus ? (a % size) + (b % size) >= size : a % size < b % size;
    const carries: Sum["carries"] = [];
    if (overflows(10)) carries.push("ten");
    if (overflows(100)) carries.push("hundred");
    const answer = Number(solveShown(shown));
    return { variant: problem.variant, ...shown, a, b, isPlus, answer, carries };
  });
}

/** The equations must lead from the first number to the answer, each from where the last ended. */
export function sumHintFaults({ question, hints, a, b, isPlus, answer }: Sum): string[] {
  const faults = hints.flatMap((hint) => [
    ...falseStatements(hint, String(answer)),
    ...textFaults(hint),
    ...hint.split("\n").filter((line) => !line || countLines(line) > 1),
    ...(hint.split("\n").length > 4 ? [`${hint} is too long`] : []),
  ]);
  let [reached, changed] = [a, 0];
  for (const [text, start, sign, change, end] of hints
    .join("\n")
    .matchAll(/(\d+) ([+-]) (\d+) = (\d+)/g)) {
    if (Number(start) !== reached || (sign === "+") !== isPlus) faults.push(`jumps to ${text}`);
    [reached, changed] = [Number(end), changed + Number(change)];
  }
  if (reached !== answer || changed !== b) faults.push(`ends at ${reached}`);
  const early = hints.slice(0, -1).join("\n");
  if (new RegExp(`\\b${answer}\\b`).test(early) || early.includes("answer"))
    faults.push("gives the answer early");
  return faults.map((fault) => `${question}: ${fault}`);
}
