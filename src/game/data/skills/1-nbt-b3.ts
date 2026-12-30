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

const COMPARE_WORDS = ["greater than", "less than", "equal to"] as const;

function compareWords(a: number, b: number): (typeof COMPARE_WORDS)[number] {
  if (a > b) return "greater than";
  if (a < b) return "less than";
  return "equal to";
}

function placeHint(n: number): string {
  if (n === 10) return "$10$ is $1$ ten.";
  if (n % 10 === 0) return `$${n}$ is $${n / 10}$ tens.`;
  const ten = Math.floor(n / 10) * 10;
  return `$${n}$ is between $${ten}$ and $${ten + 10}$.`;
}

/** Twenty numbers from a ten, with n in the first or second half, but never at the start. */
function placeRange(n: number): [number, number] {
  const ten = Math.floor(n / 10) * 10;
  const isSecondHalf = n % 10 === 0 || ten === 90 || Math.random() < 0.5;
  const first = isSecondHalf ? ten - 10 : ten;
  return [first, first + 20];
}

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

    const correct = compareWords(left, right);
    const widget: ProblemWidget = {
      type: "dropdown",
      options: {
        placeholder: "___",
        choices: COMPARE_WORDS.map((words) => ({ content: words, correct: words === correct })),
      },
    };

    return {
      id,
      standard: "1.NBT.B.3",
      variant,
      question: {
        content: `**$${left}$ is [[☃ answer]] $${right}$.**`,
        widgets: { answer: widget },
      },
      hints: [
        {
          content: "First compare the tens. If the tens are the same, compare the ones.",
        },
        { content: `$${left}$ is ${correct} $${right}$.` },
      ],
    };
  }

  // ~20% chance of number-line variant (now ~16% overall)
  if (Math.random() < 0.2) {
    const answer = randInt(10, 99);
    const phrasing = pick(NL_PHRASINGS)(answer);
    const widget: ProblemWidget = {
      type: "number-line",
      options: { range: placeRange(answer), step: 1, labelStep: 5, answer },
    };
    return {
      id,
      standard: "1.NBT.B.3",
      variant: "place_number",
      question: {
        content: `${phrasing}\n\n[[☃ number-line 1]]`,
        widgets: { "number-line 1": widget },
      },
      hints: [{ content: "Think about which tens it is between." }, { content: placeHint(answer) }],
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
    `**Compare: $${left}$ ? $${right}$**`,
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
