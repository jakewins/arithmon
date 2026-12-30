import { expect, it } from "vitest";
import { numberWords } from "../game/data/number-words";
import { wordsValue } from "./_shownProblem";

it("names every number from 1 to 1000 as US schools do", () => {
  const numbers = Array.from({ length: 1000 }, (_, i) => i + 1);
  expect(numbers.filter((n) => wordsValue(numberWords(n)) !== n)).toEqual([]);
  expect([14, 40, 73, 100, 412, 706, 1000].map(numberWords)).toEqual([
    "fourteen",
    "forty",
    "seventy-three",
    "one hundred",
    "four hundred twelve",
    "seven hundred six",
    "one thousand",
  ]);
});
