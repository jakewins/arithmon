import { describe, expect, it } from "vitest";
import { allCasts, makeWordProblem, SITUATIONS } from "../game/data/word-problems";
import { falseStatements, solveShown, textFaults } from "./_shownProblem";

const LINE_CHARS = 28;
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

function countLines(text: string): number {
  let [lines, length] = [1, 0];
  for (const word of text.split(" ")) {
    length += word.length + (length > 0 ? 1 : 0);
    if (length > LINE_CHARS) [lines, length] = [lines + 1, word.length];
  }
  return lines;
}

/** Every story there is, but for the names and the words picked at random. */
const STORIES = SITUATIONS.flatMap((situation) =>
  allCasts(["Ana", "Ben"])
    .filter(({ thing }) => !situation.startsWith("compare") || !thing.place)
    .flatMap((cast) =>
      NUMBERS.filter(([, b]) => situation !== "put_together_part" || b > 1).map(([a, b]) => ({
        situation,
        thing: cast.thing,
        ...makeWordProblem(situation, a, b, cast),
      })),
    ),
);

describe("makeWordProblem", () => {
  it("tells stories that can be solved from the text", () => {
    for (const { text, answer, hints } of STORIES) {
      expect(solveShown({ question: text, choices: [], hints }), text).toBe(String(answer));
      const shownHints = hints.map((hint) => hint.replace(/\$/g, ""));
      expect(shownHints.flatMap((hint) => falseStatements(hint, String(answer)))).toEqual([]);
      expect([text, ...shownHints].flatMap(textFaults), text).toEqual([]);
    }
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
    const pairs = allCasts(["Ana", "Ben"]).map(
      ({ thing, gain, loss }) => `${thing.one}: ${gain.past}, ${loss.past}`,
    );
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
      ]
    `);
  });
});
