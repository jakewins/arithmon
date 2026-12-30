/**
 * Procedural problem generator for 1.NBT.B.3:
 * "Compare two two-digit numbers based on meanings of the tens and
 * ones digits, recording the results of comparisons with the symbols >, =, and <."
 *
 * Variants:
 * - Comparison widget: pick >, =, or < between two numbers
 * - Number-line: "Place 37 on the number line" — builds spatial number sense
 */
import type { PerseusProblem, ProblemWidget } from "../problems";

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let counter = 0;

type Variant = "compare_tens" | "compare_ones" | "compare_equal";

function pickVariant(): Variant {
  const r = Math.random();
  if (r < 0.4) return "compare_tens";
  if (r < 0.8) return "compare_ones";
  return "compare_equal";
}

function compare(a: number, b: number): ">" | "=" | "<" {
  if (a > b) return ">";
  if (a < b) return "<";
  return "=";
}

const NL_PHRASINGS = [
  (n: number) => `**Place $${n}$ on the number line.**`,
  (n: number) => `**Find $${n}$ on the number line.**`,
];

function compareWord(a: number, b: number): "greater" | "less" | "equal" {
  if (a > b) return "greater";
  if (a < b) return "less";
  return "equal";
}

const DROPDOWN_PHRASINGS = [
  (left: number, right: number) => `**$${left}$ is [[☃ answer]] than $${right}$.**`,
  (left: number, right: number) => `**$${left}$ is [[☃ answer]] $${right}$.**`,
];

export function generate(): PerseusProblem {
  const id = `1-nbt-b3-gen-${++counter}`;

  // ~20% dropdown variant
  if (Math.random() < 0.2) {
    const variant = pickVariant();
    let left: number;
    let right: number;

    switch (variant) {
      case "compare_tens": {
        const tensA = randInt(1, 9);
        let tensB = randInt(1, 9);
        while (tensB === tensA) tensB = randInt(1, 9);
        left = tensA * 10 + randInt(0, 9);
        right = tensB * 10 + randInt(0, 9);
        break;
      }
      case "compare_ones": {
        const tens = randInt(1, 9);
        const onesA = randInt(0, 9);
        let onesB = randInt(0, 9);
        while (onesB === onesA) onesB = randInt(0, 9);
        left = tens * 10 + onesA;
        right = tens * 10 + onesB;
        break;
      }
      case "compare_equal": {
        left = randInt(10, 99);
        right = left;
        break;
      }
    }

    const correct = compareWord(left, right);
    const phrasing = pick(DROPDOWN_PHRASINGS)(left, right);
    const widget: ProblemWidget = {
      type: "dropdown",
      options: {
        placeholder: "___",
        choices: [
          { content: "greater", correct: correct === "greater" },
          { content: "less", correct: correct === "less" },
          { content: "equal", correct: correct === "equal" },
        ],
      },
    };

    return {
      id,
      standard: "1.NBT.B.3",
      variant,
      question: {
        content: phrasing,
        widgets: { answer: widget },
      },
      hints: [
        {
          content: "First compare the tens. If the tens are the same, compare the ones.",
        },
        { content: `$${left}$ is ${correct} than $${right}$.` },
      ],
    };
  }

  // ~20% chance of number-line variant (now ~16% overall)
  if (Math.random() < 0.2) {
    const answer = randInt(10, 99);
    const phrasing = pick(NL_PHRASINGS)(answer);
    const widget: ProblemWidget = {
      type: "number-line",
      options: { range: [0, 100], step: 1, labelStep: 10, answer },
    };
    return {
      id,
      standard: "1.NBT.B.3",
      variant: "place_number",
      question: {
        content: `${phrasing}\n\n[[☃ number-line 1]]`,
        widgets: { "number-line 1": widget },
      },
      hints: [
        { content: "Think about which tens it is between." },
        {
          content: `$${answer}$ is between $${Math.floor(answer / 10) * 10}$ and $${Math.ceil(answer / 10) * 10}$.`,
        },
      ],
    };
  }

  const variant = pickVariant();

  let left: number;
  let right: number;

  switch (variant) {
    case "compare_tens": {
      // Ensure tens digits are different
      const tensA = randInt(1, 9);
      let tensB = randInt(1, 9);
      while (tensB === tensA) tensB = randInt(1, 9);
      const onesA = randInt(0, 9);
      const onesB = randInt(0, 9);
      left = tensA * 10 + onesA;
      right = tensB * 10 + onesB;
      break;
    }
    case "compare_ones": {
      // Same tens digit, different ones
      const tens = randInt(1, 9);
      const onesA = randInt(0, 9);
      let onesB = randInt(0, 9);
      while (onesB === onesA) onesB = randInt(0, 9);
      left = tens * 10 + onesA;
      right = tens * 10 + onesB;
      break;
    }
    case "compare_equal": {
      left = randInt(10, 99);
      right = left;
      break;
    }
  }

  const answer = compare(left, right);

  const phrasings = [
    `**Compare: $${left}$ ○ $${right}$**`,
    `**Which symbol goes between $${left}$ and $${right}$?**`,
  ];
  const phrasing = phrasings[Math.floor(Math.random() * phrasings.length)];

  return {
    id,
    standard: "1.NBT.B.3",
    variant,
    question: {
      content: `${phrasing}\n\n[[☃ comparison 1]]`,
      widgets: {
        "comparison 1": {
          type: "comparison",
          options: {
            left: String(left),
            right: String(right),
            answer,
          },
        },
      },
    },
    hints: [
      {
        content: "First compare the tens. If the tens are the same, compare the ones.",
      },
      { content: `$${left} ${answer} ${right}$` },
    ],
  };
}
