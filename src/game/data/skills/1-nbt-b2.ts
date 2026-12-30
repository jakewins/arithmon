/**
 * Procedural problem generator for 1.NBT.B.2:
 * "Understand that the two digits of a two-digit number represent
 * amounts of tens and ones."
 *
 * Variants:
 * - "How many tens and ones in 47?" → dual-input (4 tens, 7 ones)
 * - "What number has 3 tens and 5 ones?" → numeric-input (35)
 * - "Which shows 62?" → radio with choices like "6 tens 2 ones", etc.
 */
import type { PerseusProblem } from "../problems";
import { pickWrongAnswers, shuffle } from "../radio-helpers";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** `count(1, "ten")` gives "$1$ ten", `count(3, "ten")` gives "$3$ tens". */
function count(n: number, unit: "ten" | "one"): string {
  return `$${n}$ ${unit}${n === 1 ? "" : "s"}`;
}

let counter = 0;

type Variant = "tens_ones" | "compose" | "which_shows";
const VARIANTS: Variant[] = ["tens_ones", "compose", "which_shows"];

export function generate(): PerseusProblem {
  const target = randInt(10, 99);
  const tens = Math.floor(target / 10);
  const ones = target % 10;
  const id = `1-nbt-b2-gen-${++counter}`;
  const variant = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];

  switch (variant) {
    case "tens_ones":
      // "How many tens and ones in 47?" → dual-input (4, 7)
      return {
        id,
        standard: "1.NBT.B.2",
        variant,
        question: {
          content: `**How many tens and ones in $${target}$?**\n\n[[☃ dual-input 1]]`,
          widgets: {
            "dual-input 1": {
              type: "dual-input",
              options: {
                labels: ["tens", "ones"],
                answers: [{ value: tens }, { value: ones }],
              },
            },
          },
        },
        hints: [
          {
            content:
              "The first digit tells you how many tens. The second digit tells you how many ones.",
          },
          { content: `$${target}$ has ${count(tens, "ten")} and ${count(ones, "one")}.` },
        ],
      };

    case "compose":
      // "What number has 3 tens and 5 ones?" → numeric-input (35)
      return {
        id,
        standard: "1.NBT.B.2",
        variant,
        question: {
          content: `**What number has ${count(tens, "ten")} and ${count(ones, "one")}?**\n\n[[☃ numeric-input 1]]`,
          widgets: {
            "numeric-input 1": {
              type: "numeric-input",
              options: { answers: [{ value: target, status: "correct" }] },
            },
          },
        },
        hints: [
          {
            content:
              "The first digit tells you how many tens. The second digit tells you how many ones.",
          },
          { content: `${count(tens, "ten")} and ${count(ones, "one")} $= ${target}$` },
        ],
      };

    case "which_shows": {
      // "Which shows 62?" with choices like "6 tens 2 ones", "2 tens 6 ones", etc.
      const correctContent = `${count(tens, "ten")} ${count(ones, "one")}`;
      // Swapped the digits, or one off in a digit.
      const mistakes = [ones * 10 + tens, target - 10, target + 10, target - 1, target + 1];
      const wrong = pickWrongAnswers(target, 10, 99, mistakes).map((n) => ({
        content: `${count(Math.floor(n / 10), "ten")} ${count(n % 10, "one")}`,
        correct: false,
      }));
      const choices = shuffle([{ content: correctContent, correct: true }, ...wrong]);

      return {
        id,
        standard: "1.NBT.B.2",
        variant,
        question: {
          content: `**Which shows $${target}$?**\n\n[[☃ radio 1]]`,
          widgets: {
            "radio 1": {
              type: "radio",
              options: { choices },
            },
          },
        },
        hints: [
          {
            content:
              "The first digit tells you how many tens. The second digit tells you how many ones.",
          },
          { content: `$${target}$ = ${count(tens, "ten")} and ${count(ones, "one")}` },
        ],
      };
    }
  }
}
