import { describe, expect, it } from "vitest";
import {
  allCasts,
  allCastsOfMany,
  HARD_COMPARISONS,
  isAboutTwo,
  makeThreeNumberProblem,
  makeTwoStepProblem,
  makeWordProblem,
  SITUATIONS,
  THREE_NUMBER_SITUATIONS,
  TWO_STEP_SITUATIONS,
  valueOfStep,
} from "../game/data/word-problems";
import { countLines, falseStatements, solveShown, textFaults } from "./_shownProblem";

/** `a` and `b`, with 1 in each place and totals up to 100 for grade 2. */
const NUMBERS = [
  [1, 1],
  [1, 2],
  [2, 1],
  [9, 5],
  [1, 99],
  [99, 1],
  [45, 55],
];

/** The things of grade 1, then those of grade 2, where the child with less can come first. */
const CASTS = [
  ...allCasts(["Ana", "Ben"]),
  ...allCastsOfMany(["Lily", "Omar"]).map((cast) => ({ ...cast, isFewerFirst: true })),
];

/** Every story there is, but for the names and the words picked at random. */
const STORIES = [...SITUATIONS, ...HARD_COMPARISONS].flatMap((situation) =>
  CASTS.filter(({ thing }) => !situation.startsWith("compare") || !thing.place)
    .filter(({ thing }) => !situation.startsWith("put_together") || thing.kinds.length > 1)
    .flatMap((cast) =>
      NUMBERS.filter(([, b]) => situation !== "put_together_part" || b > 1).map(([a, b]) => ({
        situation,
        thing: cast.thing,
        ...makeWordProblem(situation, a, b, cast),
      })),
    ),
);

/** With 1 where it may be, a pair that makes ten in each place, and the longest numbers. */
const THREE_NUMBERS: [number, number, number][] = [
  [2, 1, 3],
  [6, 4, 7],
  [6, 7, 4],
  [7, 6, 4],
  [1, 1, 1],
  [10, 8, 2],
  [12, 4, 1],
];

const THREE_NUMBER_STORIES = THREE_NUMBER_SITUATIONS.flatMap((situation) =>
  allCasts(["Ana", "Ben"])
    .filter(({ thing }) => situation !== "three_children" || !thing.place)
    .filter(({ thing }) => situation !== "three_groups" || thing.kinds.length > 2)
    .flatMap((cast) =>
      THREE_NUMBERS.filter(([a, , c]) => situation !== "three_groups" || (a > 1 && c > 1)).map(
        (numbers) => ({ numbers, ...makeThreeNumberProblem(situation, numbers, cast) }),
      ),
    ),
);

describe("makeThreeNumberProblem", () => {
  it("tells stories that can be solved from the text, on five lines", () => {
    for (const { text, numbers, answer, hints } of THREE_NUMBER_STORIES) {
      expect(solveShown({ question: text, choices: [], hints }), text).toBe(String(answer));
      const shownHints = hints.map((hint) => hint.replace(/\$/g, ""));
      expect(shownHints.flatMap((hint) => falseStatements(hint, String(answer)))).toEqual([]);
      expect([text, ...shownHints].flatMap(textFaults), text).toEqual([]);
      expect(text.match(/\d+/g)!.map(Number)).toEqual(numbers);
      expect(countLines(text), text).toBeLessThanOrEqual(5);
    }
  });

  it("makes a ten first if two of the numbers do", () => {
    const hintsFor = (numbers: [number, number, number]) =>
      makeThreeNumberProblem("three_children", numbers).hints.slice(1);
    const ten = ["Do any two make $10$?", "$6 + 4 = 10$.\n$10 + 7 = 17$.\nThe answer is $17$."];
    expect(hintsFor([6, 7, 4])).toEqual(ten);
    expect(hintsFor([7, 6, 4])).toEqual(ten);
    expect(hintsFor([4, 3, 5])).toEqual([
      "What is $4 + 3$?\nThen add $5$.",
      "$4 + 3 = 7$.\n$7 + 5 = 12$.\nThe answer is $12$.",
    ]);
  });
});

describe("makeTwoStepProblem", () => {
  it("tells stories that can be solved from the text, on five lines", () => {
    const casts = allCastsOfMany(["Lily", "Omar"]);
    for (const situation of TWO_STEP_SITUATIONS) {
      for (const cast of casts) {
        const { place, kinds } = cast.thing;
        if (isAboutTwo(situation) ? place : situation === "two_groups_take" && !kinds.length)
          continue;
        const { text, steps } = makeTwoStepProblem(situation, [45, 20, 11], cast);
        const answer = valueOfStep(steps[1]);
        expect(steps[1].a, text).toBe(valueOfStep(steps[0]));
        expect(solveShown({ question: text, choices: [], hints: [] }), text).toBe(String(answer));
        expect(textFaults(text), text).toEqual([]);
        expect(countLines(text), text).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe("makeWordProblem", () => {
  it("tells stories that can be solved from the text", () => {
    const faults = STORIES.flatMap(({ text, answer, hints }) => {
      const solved = solveShown({ question: text, choices: [], hints });
      const shownHints = hints.map((hint) => hint.replace(/\$/g, ""));
      const found = [
        ...(solved === String(answer) ? [] : [`the answer is ${solved}, not ${answer}`]),
        ...shownHints.flatMap((hint) => falseStatements(hint, String(answer))),
        ...[text, ...shownHints].flatMap(textFaults),
      ];
      return found.map((fault) => `${fault}: ${text}`);
    });
    expect(faults).toEqual([]);
  });

  it("fits on five lines, also with numbers up to 100", () => {
    const tooLong = STORIES.filter(({ text }) => countLines(text) > 5).map(({ text }) => text);
    expect(tooLong).toEqual([]);
  });

  it("has the noun in the question, and one thing after 1", () => {
    for (const { text, thing } of STORIES) {
      expect(text).toMatch(new RegExp(`How many (?:more |fewer )?${thing.many} [^.]+\\?$`));
      const counted = new RegExp(`(\\d+) (?:[a-z]+ )?(${thing.many}|${thing.one})\\b`, "g");
      const nouns = [...text.matchAll(counted)];
      expect(nouns.length > 0 || text.includes(` some ${thing.many}`), text).toBe(true);
      for (const [, n, noun] of nouns) expect(noun, text).toBe(n === "1" ? thing.one : thing.many);
    }
  });

  it("uses only verbs that suit the thing", () => {
    const pairs = CASTS.map(({ thing, gain, loss }) => `${thing.one}: ${gain.past}, ${loss.past}`);
    expect(pairs).toMatchInlineSnapshot(`
      [
        "shell: found, lost",
        "shell: found, gave away",
        "gem: found, lost",
        "gem: found, gave away",
        "marble: found, lost",
        "marble: found, gave away",
        "marble: got, lost",
        "marble: got, gave away",
        "sticker: got, used",
        "sticker: got, gave away",
        "card: got, lost",
        "card: got, gave away",
        "balloon: got, lost",
        "balloon: got, gave away",
        "flower: picked, gave away",
        "apple: picked, gave away",
        "cookie: baked, gave away",
        "bird: came, flew away",
        "duck: came, swam away",
        "duck: came, flew away",
        "frog: came, hopped away",
        "fish: came, swam away",
        "sheep: came, ran away",
        "shell: found, lost",
        "shell: found, gave away",
        "gem: found, lost",
        "gem: found, gave away",
        "marble: found, lost",
        "marble: found, gave away",
        "marble: got, lost",
        "marble: got, gave away",
        "sticker: got, used",
        "sticker: got, gave away",
        "card: got, lost",
        "card: got, gave away",
        "bead: found, used",
        "bead: found, lost",
        "bead: got, used",
        "bead: got, lost",
        "block: got, lost",
        "block: got, gave away",
        "coin: found, lost",
        "coin: found, gave away",
        "stamp: got, used",
        "stamp: got, gave away",
        "button: found, used",
        "button: found, lost",
        "bird: came, flew away",
        "ant: came, ran away",
        "bee: came, flew away",
        "fish: came, swam away",
        "sheep: came, ran away",
        "kid: came, went home",
        "person: got on, got off",
      ]
    `);
  });
});
