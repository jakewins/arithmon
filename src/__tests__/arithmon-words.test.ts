import { globSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { readMessages } from "../../scripts/campaign/ours";
import { toArithmonWords } from "../../scripts/campaign/texts";

// Everything that the player reads says Arithmon. Only the credits name Tuxemon: index.html and vite/licences.ts.

/** Not the monster Tux and its move Tux Attack. */
const OLD_WORD = /tux\w/i;
/** The header names the project that the file is from. The other is for developers, and no event shows it. */
const KEYS_WITH_OLD_WORD = ["", "37707_computer"];

/** A slug, a text key or a path, such as `tuxeball_candy`. */
const isCodeName = (text: string) =>
  !/\s/.test(text) && (/[_/.-]/.test(text) || !/[A-Z]/.test(text));
const isOldText = (text: string) => OLD_WORD.test(text) && !isCodeName(text);

/** Each text in the code, but not those of comments, errors and the console. */
function textsInCode(path: string): string[] {
  const texts: string[] = [];
  const visit = (node: ts.Node) => {
    const isForDevelopers =
      (ts.isNewExpression(node) && node.expression.getText() === "Error") ||
      (ts.isCallExpression(node) && node.expression.getText().startsWith("console."));
    if (isForDevelopers) return;
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node)) texts.push(node.text);
    if (ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) texts.push(node.text);
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true));
  return texts;
}

function textsInData(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(textsInData) : [];
}

/** What events say without a text key. */
const textsInEvents = (path: string) =>
  textsInData(parse(readFileSync(path, "utf8"))).filter((line) => line.startsWith("dialog "));

describe("what the player reads", () => {
  it("has no old word in the texts", () => {
    const texts = [...readMessages("public/assets/l10n/en_US.po")];
    expect(texts.length).toBeGreaterThan(5000);
    const old = texts.filter(([, text]) => OLD_WORD.test(text)).map(([key]) => key);
    expect(old).toEqual(KEYS_WITH_OLD_WORD);
  });

  it.each([
    ["src/**/*.ts", textsInCode],
    [
      "src/game/data/**/*.json",
      (path: string) => textsInData(JSON.parse(readFileSync(path, "utf8"))),
    ],
    ["public/assets/events/**/*.yaml", textsInEvents],
  ])("has no old word in %s", (files, textsIn) => {
    const paths = globSync(files).filter((path) => !path.includes("__tests__"));
    const texts = paths.flatMap(textsIn);
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.filter(isOldText)).toEqual([]);
  });
});

it.each([
  ["a tuxemon, A Tuxeball, A TUXEMON", "an arithmon, An Arithball, AN ARITHMON"],
  ["a new tuxemon", "a new arithmon"],
  [
    "one\\na tuxemon, a\\n tuxemon, a 'Tuxball'",
    "one\\nan arithmon, an\\n arithmon, an 'Arithball'",
  ],
  ["Tuxemon's Tuxepedia, TUXEPEDIA", "Arithmon's Arithpedia, ARITHPEDIA"],
  ["Tuxemart Tuxecenter TuxeVault", "Arithmart Arithcenter ArithVault"],
  ["Tuxcoin TuxTube Tuxeballs", "Arithcoin ArithTube Arithballs"],
  ["a Tux. TUX uses Tux Attack", "a Tux. TUX uses Tux Attack"],
  ["Tuxemon: Spyder and the Cathedral", "Spyder and the Cathedral"],
])("turns %j from upstream into ours", (upstream, ours) => {
  expect(toArithmonWords(upstream)).toBe(ours);
});
