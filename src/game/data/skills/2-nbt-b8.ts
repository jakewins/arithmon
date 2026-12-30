/**
 * Procedural problem generator for 2.NBT.B.8:
 * "Mentally add 10 or 100 to a given number 100–900, and mentally subtract 10 or 100 from a given
 * number 100–900"
 */
import type { PerseusProblem, ProblemWidget } from "../problems";
import { makeRadioWidget, shuffle } from "../radio-helpers";

/** How often 10 more or 10 less also changes the hundreds, which is the hard part. */
const NEW_HUNDRED_SHARE = 0.4;

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function count(n: number, unit: string): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

/** "$200 + 90 + 5$" for 295. */
function toSum(n: number): string {
  const parts = [n - (n % 100), (n % 100) - (n % 10), n % 10].filter(Boolean);
  return parts.join(" + ");
}

interface Task {
  base: number;
  step: 10 | 100;
  isMore: boolean;
}

function changesHundred({ base, step, isMore }: Task): boolean {
  return step === 10 && Math.floor((base % 100) / 10) === (isMore ? 9 : 0);
}

function pickTask(): Task {
  const step = Math.random() < 0.5 ? 10 : 100;
  const isMore = Math.random() < 0.5;
  const isHard = step === 10 && Math.random() < NEW_HUNDRED_SHARE;
  for (;;) {
    const task: Task = { base: randInt(100, 900), step, isMore };
    if (changesHundred(task) === isHard) return task;
  }
}

function hintsForTen({ base, isMore }: Task, answer: number): string[] {
  const tens = Math.floor((base % 100) / 10);
  const start = `$10$ is $1$ ten.\nLook at the tens of $${base}$.`;
  if (changesHundred({ base, step: 10, isMore })) {
    const hundreds = Math.floor(answer / 100);
    const left = `${hundreds ? count(hundreds, "hundred") : "No hundreds"} ${hundreds === 1 ? "is" : "are"} left.`;
    const steps = isMore
      ? [
          "$9$ tens and $1$ more\nis $10$ tens.",
          `That is a new hundred.\nNow there are $${hundreds}$ hundreds\nand no tens.`,
        ]
      : [
          "There are no tens.\nTake $1$ hundred apart:\nit is $10$ tens.",
          `${left}\nTake $1$ ten away.\nThen $9$ tens are left.`,
        ];
    // The sum of 100 would be "100 = 100".
    const sum = toSum(answer);
    return [start, ...steps, sum.includes("+") ? `$${sum} = ${answer}$.` : ""];
  }
  return [
    start,
    isMore
      ? `${count(tens, "ten")} and $1$ more\nis ${count(tens + 1, "ten")}.`
      : `${count(tens, "ten")} take away $1$\nis ${count(tens - 1, "ten")}.`,
    "",
  ];
}

function hintsForHundred({ base, isMore }: Task): string[] {
  const hundreds = Math.floor(base / 100);
  return [
    `$100$ is $1$ hundred.\nLook at the hundreds of $${base}$.`,
    isMore
      ? `${count(hundreds, "hundred")} and $1$ more\nis ${count(hundreds + 1, "hundred")}.`
      : `${count(hundreds, "hundred")} take away $1$\nis ${count(hundreds - 1, "hundred")}.`,
    isMore && hundreds === 9 ? "$10$ hundreds is $1000$." : "",
  ];
}

function makeHints(task: Task, answer: number): string[] {
  const { base, step, isMore } = task;
  const hints = step === 10 ? hintsForTen(task, answer) : hintsForHundred(task);
  const sum = hints.pop();
  const worked = `$${base} ${isMore ? "+" : "-"} ${step} = ${answer}$.`;
  const same = `The ${step === 10 ? "hundreds" : "tens"} and ones\nstay the same.`;
  if (!changesHundred(task)) hints[hints.length - 1] += `\n${same}`;
  return [...hints, `${sum ? `${sum}\n` : ""}${worked}\nThe answer is $${answer}$.`];
}

/** The most likely first: the hundred forgotten, a wrong digit, the wrong way. */
function mistakesFor(task: Task, answer: number): number[] {
  const { base, step, isMore } = task;
  const sign = isMore ? 1 : -1;
  const others = [1, 10, 100].filter((other) => other !== step);
  return [
    // 302 for 392 + 10, and 395 for 305 - 10.
    ...(changesHundred(task) ? [answer - 100 * sign] : []),
    ...shuffle([...others.map((other) => base + other * sign), base - step * sign]),
    ...shuffle([answer - step, answer + step, answer - 100, answer + 100]),
  ];
}

let counter = 0;

export function generate(): PerseusProblem {
  const task = pickTask();
  const { base, step, isMore } = task;
  const answer = isMore ? base + step : base - step;
  const text =
    Math.random() < 0.5
      ? `What is $${step}$ ${isMore ? "more" : "less"} than $${base}$?`
      : `What is $${base} ${isMore ? "+" : "-"} ${step}$?`;

  const useRadio = Math.random() < 0.3;
  const widgetKey = useRadio ? "radio 1" : "numeric-input 1";
  const widget: ProblemWidget = useRadio
    ? makeRadioWidget(answer, 0, 1000, mistakesFor(task, answer))
    : { type: "numeric-input", options: { answers: [{ value: answer, status: "correct" }] } };

  return {
    id: `2-nbt-b8-gen-${++counter}`,
    standard: "2.NBT.B.8",
    variant: `${step === 10 ? "ten" : "hundred"}_${isMore ? "more" : "less"}`,
    question: {
      content: `**${text}**\n\n[[☃ ${widgetKey}]]`,
      widgets: { [widgetKey]: widget },
    },
    hints: makeHints(task, answer).map((content) => ({ content })),
  };
}
