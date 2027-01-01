/** Upstream's texts, as our game says them: everything is called Arithmon. */
import { join } from "node:path";
import { readMessages } from "./ours";
import { MOD } from "./upstream";

/** Tuxeball and Tuxball, TuxTube and so on. Not the monster Tux, and not the address tuxemon.org. */
const OLD_WORD = "tuxe?(?=(?:mon(?!\\.org)|ball|pedia|mart|cent(?:er|re)|vault|coin|tube))";
/** In a .po file, a line break is a backslash and an `n`. */
const ARTICLE = new RegExp(
  `(?<=^|[^a-z]|\\\\n)a(?=(?:\\s|\\\\n|["'“‘*(\\\\])+(${OLD_WORD}[a-z]+))`,
  "gi",
);

/** The name of the game is on the line above it. */
const CAMPAIGN = "Spyder and the Cathedral";

/** The text with our words for upstream's: "a Tuxeball" becomes "an Arithball". */
export function toArithmonWords(text: string): string {
  return text
    .replace(`Tuxemon: ${CAMPAIGN}`, CAMPAIGN)
    .replace("Tu+em0n", "Ar1thm0n") // A broken text, on purpose.
    .replace(ARTICLE, (a, word: string) =>
      a === "A" && word === word.toUpperCase() ? "AN" : `${a}n`,
    )
    .replace(new RegExp(OLD_WORD, "gi"), (old) => {
      if (old === old.toUpperCase()) return "ARITH";
      return old.startsWith("T") ? "Arith" : "arith";
    });
}

/** Upstream's texts by key, in our words. */
export function readUpstreamTexts(): Map<string, string> {
  const texts = readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  return new Map([...texts].map(([key, text]) => [key, toArithmonWords(text)]));
}
