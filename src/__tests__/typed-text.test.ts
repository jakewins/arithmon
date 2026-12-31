import { expect, it } from "vitest";
import { lettersAfter } from "../game/ui/typedText";

it.each([
  { ms: 0, length: 20, staysFor: 3000, shown: 0, why: "starts empty" },
  { ms: 100, length: 20, staysFor: 3000, shown: 5, why: "50 letters a second, as upstream" },
  { ms: 400, length: 20, staysFor: 3000, shown: 20, why: "complete" },
  { ms: 9000, length: 20, staysFor: 3000, shown: 20, why: "never more than all" },
  { ms: 500, length: 60, staysFor: 1000, shown: 60, why: "half of a short time is left to read" },
  { ms: 0, length: 0, staysFor: 3000, shown: 0, why: "no text" },
])("types a text: $why", ({ ms, length, staysFor, shown }) => {
  expect(lettersAfter(ms, length, staysFor)).toBe(shown);
});
