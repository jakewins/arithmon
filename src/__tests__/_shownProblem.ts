/** Reads a math problem as the player sees it and works out the answer from that text alone. */
import { toDisplayText, type PerseusProblem, type ProblemFigure } from "../game/data/problems";

export interface ShownProblem {
  question: string;
  figure?: ProblemFigure;
  /** Choices in order, for radio and dropdown problems. */
  choices: string[];
  hints: string[];
}

export function toShownProblem({ question, hints }: PerseusProblem): ShownProblem {
  const widget = Object.values(question.widgets)[0];
  const choices =
    widget.type === "radio" || widget.type === "dropdown" ? widget.options.choices : [];
  return {
    question: toDisplayText(question.content),
    figure: question.figure,
    choices: choices.map((choice) => toDisplayText(choice.content)),
    hints: hints.map((hint) => toDisplayText(hint.content)),
  };
}

/** Each different item once. Checking the same one again only takes time. */
export function different<T>(items: T[]): T[] {
  return [...new Map(items.map((item) => [JSON.stringify(item), item])).values()];
}

/** Letters on one line of the math screen. */
const LINE_CHARS = 28;

/** Lines that a text without line ends takes on the math screen. */
export function countLines(text: string): number {
  if (text.length <= LINE_CHARS) return 1;
  let [lines, length] = [1, 0];
  // Each word but the last needs room for the space after it.
  for (const word of text.match(/\S+ ?/g) ?? []) {
    length += word.length;
    if (length > LINE_CHARS) [lines, length] = [lines + 1, word.length];
  }
  return lines;
}

/** The value of `7`, `10 - 3`, `2 + 6 + 4` or `3 tens 5 ones`. */
export function valueOf(text: string): number {
  const value = knownValues.get(text) ?? readValue(text);
  knownValues.set(text, value);
  return value;
}

/** The tests ask for the same few sums again and again. */
const knownValues = new Map<string, number>();

function readValue(text: string): number {
  const places = text.match(/^(\d+) tens? (?:and )?(\d+) ones?$/);
  if (places) return Number(places[1]) * 10 + Number(places[2]);
  if (!/^\d+(?: [+-] \d+)*$/.test(text)) throw new Error(`Not a number or sum: "${text}"`);
  const terms = text.replace(/ ([+-]) /g, " $1").split(" ");
  return terms.reduce((sum, term) => sum + Number(term), 0);
}

/** `7 hundreds, 0 tens and 6 ones`, or without some of the parts. */
const PLACES = String.raw`\d+ hundreds?(?:(?:, | and |,\n)\d+ (?:tens?|ones?))*`;

function placesValue(text: string): number {
  const units = { hundred: 100, ten: 10, one: 1 };
  const parts = [...text.matchAll(/(\d+) (hundred|ten|one)/g)];
  return parts.reduce((sum, [, n, unit]) => sum + Number(n) * units[unit as keyof typeof units], 0);
}

const WORDS_TO_NINE = "one two three four five six seven eight nine".split(" ");
const WORDS_FROM_TEN =
  "ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const WORDS_FOR_TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const DIGIT_WORD = WORDS_TO_NINE.join("|");
const NUMBER_WORDS = new RegExp(
  `^(?:(${DIGIT_WORD}) hundred(?: |$))?(?:(${WORDS_FROM_TEN.join("|")})|` +
    `(?:(${WORDS_FOR_TENS.join("|")})(?:-|$))?(${DIGIT_WORD})?)$`,
);

/** The value of "seven hundred six". Throws for other spellings, such as "forty two". */
export function wordsValue(words: string): number {
  if (words === "one thousand") return 1000;
  const match = words.match(NUMBER_WORDS);
  if (!match || /[ -]$|^$/.test(words)) throw new Error(`Not a number in words: "${words}"`);
  const [, hundreds, teen, tens, ones] = match;
  const digit = (word?: string) => (word ? WORDS_TO_NINE.indexOf(word) + 1 : 0);
  const rest = teen
    ? WORDS_FROM_TEN.indexOf(teen) + 10
    : (tens ? WORDS_FOR_TENS.indexOf(tens) + 2 : 0) * 10 + digit(ones);
  return digit(hundreds) * 100 + rest;
}

const TERM = String.raw`(?:\d+|\?)`;
const SIDE = String.raw`${TERM}(?: [+-] ${TERM})*`;
const EQUATION = new RegExp(`(${SIDE}) = (${SIDE})`, "g");

/** The one number that makes every equation in the text true. */
function unknownIn(text: string): number {
  const equations = [...text.replace(/___/g, "?").matchAll(EQUATION)];
  /** Left side less right side of each equation. */
  const differencesWith = (n: number) =>
    equations.map(([, left, right]) => {
      return valueOf(left.replace("?", String(n))) - valueOf(right.replace("?", String(n)));
    });
  // There are only sums, so each step of the unknown changes the difference by the same amount.
  const [[atZero], [atOne]] = [differencesWith(0), differencesWith(1)];
  const unknown = atZero / (atZero - atOne);
  if (!Number.isInteger(unknown) || unknown < 0 || differencesWith(unknown).some(Boolean))
    throw new Error(`no answer: ${unknown}`);
  return unknown;
}

function choiceWorth(target: number, choices: string[]): string {
  const right = choices.filter((choice) => valueOf(choice) === target);
  if (right.length !== 1) throw new Error(`${right.length} right choices`);
  return right[0];
}

function orderWords(left: number, right: number): string {
  if (left > right) return "greater than";
  return left < right ? "less than" : "equal to";
}

function oddOrEven(n: number): string {
  return n % 2 === 0 ? "Even" : "Odd";
}

/** The number of objects in the picture, which must show what the question names. */
function countShown({ figure }: ShownProblem, name: string): number {
  if (figure === undefined || figure.type === "number-line" || `${figure.shape}s` !== name)
    throw new Error(`no ${name}`);
  return figure.type === "array" ? figure.rows * figure.columns : figure.count;
}

function shownJump({ figure }: ShownProblem): { from: number; to: number } {
  if (figure?.type !== "number-line") throw new Error("no jump");
  return figure.jump;
}

const OBJECT = "[a-z]+";
const PLACE = "(?: (?:in|on|by) a [a-z]+)?";

/** Question patterns with a rule for the answer. `n` has the numbers in the pattern's groups. */
const RULES: [RegExp, (n: number[], shown: ShownProblem, match: string[]) => string | number][] = [
  [/^(?:What is|Solve:) (\d+(?: [+-] \d+)+)\??$/, (_, __, [, sum]) => valueOf(sum)],
  [/^(?:Show|Find) (\d+ [+-] \d+)\son the number line\.$/, (_, __, [, sum]) => valueOf(sum)],
  [/^(?:Place|Find) (\d+) on the number line\.$/, ([n]) => n],
  [/^How long is the jump\?$/, (_, shown) => Math.abs(shownJump(shown).to - shownJump(shown).from)],
  [/^Where does the jump land\?$/, (_, shown) => shownJump(shown).to],
  [/^What number added to (\d+) makes (\d+)\?$/, ([part, whole]) => whole - part],
  [/^What number has (\d+) tens? and (\d+) ones?\?$/, ([tens, ones]) => tens * 10 + ones],
  [
    /^How many hundreds, tens and ones in (\d)(\d)(\d)\?$/,
    ([hundreds, tens, ones]) => `${hundreds},${tens},${ones}`,
  ],
  [
    new RegExp(`^What number (?:has|is) (${PLACES})\\?$`),
    (_, __, [, places]) => placesValue(places),
  ],
  [
    /^(?:Write with digits:|Which number is this\?)\n([a-z -]+)$/,
    (_, __, [, words]) => wordsValue(words),
  ],
  [/^(\d+)00 is how many hundreds\?$/, ([n]) => n],
  [/^How many tens make (\d+)\?$/, ([n]) => n / 10],
  [/^How many tens and ones in (\d+)\?$/, ([n]) => `${Math.floor(n / 10)},${n % 10}`],
  [/^(\d+) tens? - (\d+) tens? = \? tens$/, ([a, b]) => a - b],
  [/^Which shows (\d+)\?$/, ([n], { choices }) => choiceWorth(n, choices)],
  [
    /^Which is the same as (\d+(?: [+-] \d+)+)\?$/,
    (_, { choices }, [, sum]) => choiceWorth(valueOf(sum), choices),
  ],
  [
    /^(\d+ [+-] \d+) = (\d+)\.\nSo (.+)$/,
    (_, __, [, known, value, asked]) => {
      if (valueOf(known) !== Number(value)) throw new Error("the known fact is false");
      return unknownIn(asked);
    },
  ],
  [
    /^Is the number of ([a-z]+)\nodd or even\?$/,
    (_, shown, [, name]) => oddOrEven(countShown(shown, name)),
  ],
  [/^Is (\d+) odd or even\?$/, ([n]) => oddOrEven(n)],
  [/^Use the same number twice:\n(\d+) = \? \+ \?$/, ([total]) => total / 2],
  [
    /^Which shows (\d+) as\ntwo equal groups\?$/,
    ([total], { choices }) => {
      const right = choices.filter((choice) => {
        const [a, b] = choice.split(" + ").map(Number);
        return a === b && a + b === total;
      });
      if (right.length !== 1) throw new Error(`${right.length} right choices`);
      return right[0];
    },
  ],
  [/^How many ([a-z]+)\?$/, (_, shown, [, name]) => countShown(shown, name)],
  [
    /^Which adds up the rows\?$/,
    (_, { figure, choices }) => {
      if (figure?.type !== "array") throw new Error("no rows");
      const right = choices.filter((choice) => {
        const terms = choice.split(" + ").map(Number);
        return terms.length === figure.rows && terms.every((term) => term === figure.columns);
      });
      // Another sum with the right total, such as that of the columns, would be fair too.
      if (right[0] !== choiceWorth(figure.rows * figure.columns, choices))
        throw new Error("no sum");
      return right[0];
    },
  ],
  [
    /^There are (\d+) rows\.\nEach row has (\d+) ([a-z]+)\.\nHow many \3\?$/,
    ([rows, inRow]) => rows * inRow,
  ],
  [/^Which pair of numbers makes (\d+)\?$/, ([n], { choices }) => choiceWorth(n, choices)],
  [/^What is (10|100) more than (\d+)\?$/, ([step, n]) => n + step],
  [/^What is (10|100) less than (\d+)\?$/, ([step, n]) => n - step],
  [/^Start at (\d+)\. Find 10 more\.$/, ([n]) => n + 10],
  [/^Start at (\d+)\. Find 10 less\.$/, ([n]) => n - 10],
  [
    /^Start at (\d+)\. Count (on|back) (\d+)\. Where are you\?$/,
    ([start, , steps], _, [, , way]) => (way === "on" ? start + steps : start - steps),
  ],
  [
    /^(?:Which number is missing\?|Count (by|back by) (ones|fives|tens|hundreds):)\n(.+)$/,
    (_, __, [, way, name, row]) => {
      const size = { ones: 1, fives: 5, tens: 10, hundreds: 100 }[name];
      const known = row.split(", ").map(Number);
      const fits = Array.from({ length: 1001 }, (_, n) => n).filter((n) => {
        const numbers = known.map((number) => (isNaN(number) ? n : number));
        const step = numbers[1] - numbers[0];
        const isNamed = size === undefined || step === (way === "by" ? size : -size);
        return isNamed && numbers.every((number, i) => i === 0 || number - numbers[i - 1] === step);
      });
      if (fits.length !== 1) throw new Error(`${fits.length} answers`);
      return fits[0];
    },
  ],
  [/^Count on to find (\d+ \+ \d+)\.$/, (_, __, [, sum]) => valueOf(sum)],
  [/^Count back to find (\d+ - \d+)\.$/, (_, __, [, sum]) => valueOf(sum)],
  [/^Show 10 more than (\d+) on the number line\.$/, ([n]) => n + 10],
  [/^Show 10 less than (\d+) on the number line\.$/, ([n]) => n - 10],
  [/^(\d+) is ___ (\d+)\.$/, ([left, right]) => orderWords(left, right)],
  [
    /^(?:Compare: (\d+) \? (\d+)|Which symbol goes between (\d+) and (\d+)\?)$/,
    (n) => {
      const [left, right] = n.filter((value) => !isNaN(value));
      return left === right ? "=" : left > right ? ">" : "<";
    },
  ],
  [
    /^Which is (greater|less),\n(\d+) or (\d+)\?$/,
    ([, a, b], _, [, word]) => (word === "greater" ? Math.max(a, b) : Math.min(a, b)),
  ],
  [
    /^(?:Is this true or false\?\s+(.+) = (.+)|Is (.+) = (.+) true or false\?)$/,
    (_, __, [, ...sides]) => {
      const [left, right] = sides.filter(Boolean).map(valueOf);
      return left === right ? "True" : "False";
    },
  ],
  [
    /^To find (\d+ - \d+), think:\n(.+)\.$/,
    (_, __, [, difference, equation]) => {
      const unknown = unknownIn(equation);
      if (valueOf(difference) !== unknown) throw new Error("the two parts do not agree");
      return unknown;
    },
  ],
  // A group grows or gets smaller. One of the three numbers is missing or "some".
  [
    new RegExp(
      String.raw`^(?:\w+ had|There (?:was|were)) (\d+|some) ${OBJECT}${PLACE}\. ` +
        String.raw`(?:\w+ [a-z ]+? )?(\d+|[Ss]ome) (more|of them)(?: [a-z ]+)?\. ` +
        String.raw`(?:Now (?:\w+ has|there is|there are) (\d+)\. )?How many (.+)\?$`,
    ),
    (_, __, [, start, change, word, end, asked]) => {
      const sign = word === "more" ? 1 : -1;
      if (end === undefined) {
        if (!asked.endsWith(" now")) throw new Error(`asks for "${asked}"`);
        return Number(start) + sign * Number(change);
      }
      const isStart = start === "some";
      if (isStart !== asked.endsWith(" at first")) throw new Error(`asks for "${asked}"`);
      return isStart ? Number(end) - sign * Number(change) : sign * (Number(end) - Number(start));
    },
  ],
  [
    new RegExp(
      String.raw`^(?:\w+ has|There (?:is|are)) (\d+) ([a-z]+) (${OBJECT}) and (\d+) ([a-z]+) (${OBJECT})${PLACE}\. ` +
        String.raw`How many ${OBJECT} (?:does \w+ have|are there) in all\?$`,
    ),
    ([a, , , b]) => a + b,
  ],
  [
    new RegExp(
      String.raw`^(?:\w+ has|There are) (\d+) ${OBJECT}${PLACE}\. ` +
        String.raw`(\d+) (?:is|are) ([a-z]+)\. The rest are ([a-z]+)\. How many ${OBJECT} are \4\?$`,
    ),
    ([whole, part]) => whole - part,
  ],
  [
    new RegExp(
      String.raw`^(\w+) has (\d+) ${OBJECT}\. (\w+) has (\d+) ${OBJECT}\. ` +
        String.raw`How many (more|fewer) ${OBJECT} does (\w+) have than (\w+)\?$`,
    ),
    (_, __, [, nameA, a, nameB, b, word, asked, other]) => {
      const has = { [nameA]: Number(a), [nameB]: Number(b) };
      return word === "more" ? has[asked] - has[other] : has[other] - has[asked];
    },
  ],
  [
    new RegExp(
      String.raw`^(\w+) has (\d+) (more|fewer) ${OBJECT} than (\w+)\. \4 has (\d+) ${OBJECT}\. ` +
        String.raw`How many ${OBJECT} does \1 have\?$`,
    ),
    (_, __, [, , difference, word, , other]) =>
      Number(other) + (word === "more" ? 1 : -1) * Number(difference),
  ],
  // The harder wording: the known child is the one with "more" or "fewer".
  [
    new RegExp(
      String.raw`^(\w+) has (\d+) (more|fewer) ${OBJECT} than (\w+)\. \1 has (\d+) ${OBJECT}\. ` +
        String.raw`How many ${OBJECT} does \4 have\?$`,
    ),
    (_, __, [, , difference, word, , known]) =>
      Number(known) + (word === "more" ? -1 : 1) * Number(difference),
  ],
  // Two steps: a group grows, then gets smaller, or the other way round.
  [
    new RegExp(
      String.raw`^(?:\w+ had|There were) (\d+) ${OBJECT}${PLACE}\. ` +
        String.raw`(?:\w+ [a-z ]+ )?(\d+) more(?: [a-z ]+)?\. ` +
        String.raw`Then (?:\w+ [a-z ]+ )?(\d+)(?: (?!more)[a-z ]+)?\. ` +
        String.raw`How many ${OBJECT} (?:does \w+ have|are there) now\?$`,
    ),
    ([start, gain, loss]) => start + gain - loss,
  ],
  [
    new RegExp(
      String.raw`^(?:\w+ had|There were) (\d+) ${OBJECT}${PLACE}\. ` +
        String.raw`(?:\w+ [a-z ]+ )?(\d+) of them(?: [a-z ]+)?\. ` +
        String.raw`Then (?:\w+ [a-z ]+ )?(\d+) more(?: [a-z ]+)?\. ` +
        String.raw`How many ${OBJECT} (?:does \w+ have|are there) now\?$`,
    ),
    ([start, loss, gain]) => start - loss + gain,
  ],
  [
    new RegExp(
      String.raw`^(?:\w+ had|There were) (\d+) [a-z]+ and (\d+) [a-z]+ ${OBJECT}${PLACE}\. ` +
        String.raw`Then (?:\w+ [a-z ]+ )?(\d+)(?: [a-z ]+)?\. ` +
        String.raw`How many ${OBJECT} (?:does \w+ have|are there) now\?$`,
    ),
    ([a, b, c]) => a + b - c,
  ],
  [
    new RegExp(
      String.raw`^(\w+) has (\d+) ${OBJECT}\. \w+ has (\d+) (more|fewer) than \1\. ` +
        String.raw`How many ${OBJECT} do they have in all\?$`,
    ),
    (_, __, [, , a, difference, word]) =>
      2 * Number(a) + (word === "more" ? 1 : -1) * Number(difference),
  ],
  // Three numbers to add: groups, children, or a group that grows twice.
  [
    new RegExp(
      String.raw`^(?:\w+ has|There are) (\d+) ([a-z]+), (\d+) ([a-z]+) and (\d+) ([a-z]+) (${OBJECT})${PLACE}\. ` +
        String.raw`How many \7 (?:does \w+ have|are there) in all\?$`,
    ),
    ([a, , b, , c]) => a + b + c,
  ],
  [
    new RegExp(
      String.raw`^\w+ has (\d+) ${OBJECT}\. \w+ has (\d+) ${OBJECT}\. \w+ has (\d+) ${OBJECT}\. ` +
        String.raw`How many ${OBJECT} do they have in all\?$`,
    ),
    ([a, b, c]) => a + b + c,
  ],
  [
    new RegExp(
      String.raw`^(?:\w+ had|There (?:was|were)) (\d+) ${OBJECT}${PLACE}\. ` +
        String.raw`(?:\w+ [a-z]+ )?(\d+) more(?: [a-z]+)?\. Then (?:\w+ [a-z]+ )?(\d+) more(?: [a-z]+)?\. ` +
        String.raw`How many ${OBJECT} (?:does \w+ have|are there) now\?$`,
    ),
    ([a, b, c]) => a + b + c,
  ],
  // Stories about length. All lengths in one must have the same unit.
  [
    /^A \w+ is (\d+) (\w+) long\. You [a-z ]+ (\d+) \2\. How many \2 are left\?$/,
    ([whole, , part]) => whole - part,
  ],
  [
    /^A [a-z ]+ is (\d+) (\w+) (long|tall)\. (?:It grows|You add) (\d+) \2\. How many \2 \3 is it now\?$/,
    ([start, , , more]) => start + more,
  ],
  [
    /^A (\w+) is (\d+) (\w+) long\. A (\w+) is (\d+) \3 long\. How many \3 (longer|shorter) is the (\w+)\?$/,
    (_, __, [, nameA, a, , nameB, b, word, asked]) => {
      const size = { [nameA]: Number(a), [nameB]: Number(b) };
      const other = asked === nameA ? nameB : nameA;
      return (word === "longer" ? 1 : -1) * (size[asked] - size[other]);
    },
  ],
  [
    /^You need (\d+) (\w+) of \w+\. You have (\d+) \2\. How many more \2 do you need\?$/,
    ([whole, , part]) => whole - part,
  ],
  [
    /^A \w+ was (\d+) (\w+) (long|tall)\. Now it is (\d+) \2 \3\. How many \2 did it grow\?$/,
    ([before, , , now]) => now - before,
  ],
  // Stories about money. The text must tell what each coin is worth.
  [
    /^You have (\d+) ([a-z]+)(?:\nand (\d+) ([a-z]+))?\.\n((?:A [a-z]+ is \d+ cents?\.\n)+)How many cents is that\?$/,
    (_, __, [, a, coinA, b, coinB, worths]) => {
      const worthOf = (coins: string) => {
        const one = coins.replace("ies", "y").replace(/s$/, "");
        return Number(worths.match(new RegExp(`A ${one} is (\\d+)`))![1]);
      };
      return Number(a) * worthOf(coinA) + (b ? Number(b) * worthOf(coinB) : 0);
    },
  ],
  [
    /^A [a-z ]+ costs \$(\d+)\.\nA [a-z ]+ costs \$(\d+)\.\nHow many dollars for both\?$/,
    ([a, b]) => a + b,
  ],
  [
    /^A [a-z ]+ costs \$(\d+)\.\nYou pay with a \$(\d+) bill\.\nHow many dollars\ndo you get back\?$/,
    ([cost, paid]) => paid - cost,
  ],
  [
    /^An? [a-z]+ costs (\d+)¢\.\nYou pay with (\d+)¢\.\nHow many cents\ndo you get back\?$/,
    ([cost, paid]) => paid - cost,
  ],
  // An equation with an unknown, with or without a line of text above it.
  [
    new RegExp(
      `^(?:Find the missing number:\\s+)?${SIDE} = ${SIDE}(?:\\nThink: ${SIDE} = ${SIDE})?$`,
    ),
    (_, { question }) => unknownIn(question),
  ],
];

/** The right answer, as the player types or picks it. Throws if the text is not understood. */
export function solveShown(shown: ShownProblem): string {
  const rules = RULES.filter(([pattern]) => pattern.test(shown.question));
  if (rules.length !== 1) throw new Error(`${rules.length} rules for "${shown.question}"`);
  const [[pattern, answer]] = rules;
  const match = shown.question.match(pattern)!;
  return String(answer(match.slice(1).map(Number), shown, match));
}

const adds = ([a, b, sum]: string[]) => Number(a) + Number(b) === Number(sum);
const [n, places] = [String.raw`(\d+)`, String.raw`(\d+ tens? and \d+ ones?)`];
const side = String.raw`(\d+ tens? and \d+ ones?|\d+(?: [+-] \d+)*)(?! tens?)`;

/**
 * What a hint may state, and when it is true. The first part is text that each such statement has:
 * a search for it is much faster than the pattern, and most hints have only a few of them.
 */
const CHECKS: [string, RegExp, (parts: string[], answer: string) => boolean][] = [
  [" = ", new RegExp(`${side} = ${side}`, "g"), ([a, b]) => valueOf(a) === valueOf(b)],
  [" has ", new RegExp(`${n} has ${places}`, "g"), ([a, b]) => Number(a) === valueOf(b)],
  [" ten", new RegExp(`${n} is ${n} tens?\\.`, "g"), ([a, b]) => Number(a) === Number(b) * 10],
  ["hundred", new RegExp(`${n} is (${PLACES})`, "g"), ([a, b]) => Number(a) === placesValue(b)],
  ["hundred", new RegExp(`(${PLACES}) is ${n}`, "g"), ([a, b]) => placesValue(a) === Number(b)],
  [
    "irst",
    /take away (\d+)(?: more)?:\s+first (\d+), then (\d+)/gi,
    ([n, first, rest]) => Number(n) === Number(first) + Number(rest),
  ],
  ["From ", /From (\d+) to (\d+) is (\d+)/g, ([a, b, n]) => Number(b) - Number(a) === Number(n)],
  [" make ", /(\d+) and (\d+) make (\d+)\b/g, adds],
  [" ten", /(\d+) tens? is (\d+)\b(?! tens?)/g, ([a, b]) => Number(a) * 10 === Number(b)],
  [" + ", /(\d+) is (\d+(?: \+ \d+)+)/g, ([a, sum]) => Number(a) === valueOf(sum)],
  [" one", new RegExp(`${n} is ${places}`, "g"), ([a, b]) => Number(a) === valueOf(b)],
  [
    " is ",
    /^([A-Z][a-z-]+(?: hundred| thousand)?) is (.+)\.$/gm,
    ([words, digits]) => {
      // "It is" and "The answer is" are not about words for numbers.
      if (!NUMBER_WORDS.test(words.toLowerCase()) && words !== "One thousand") return true;
      const tens = digits.match(/^(\d+) tens?$/)?.[1];
      const value = tens ? Number(tens) * 10 : valueOf(digits.replace(" and ", " + "));
      return wordsValue(words.toLowerCase()) === value;
    },
  ],
  [" ten", /(\d+) tens? and (\d+) tens? is (\d+) tens?/g, adds],
  [
    " take away ",
    /(\d+) tens? take away (\d+) tens?\s+is (\d+) tens?/g,
    ([a, b, left]) => Number(a) - Number(b) === Number(left),
  ],
  [" more is ", /(\d+) and (\d+) more is (\d+)/g, adds],
  [
    "is ",
    /(\d+) (?:hundred|ten)s? (and|take away) (\d+)(?: more)?\s+is (\d+) (?:hundred|ten)/g,
    ([a, word, n, b]) => Number(a) + (word === "and" ? 1 : -1) * Number(n) === Number(b),
  ],
  // The words before a sum name the numbers in it.
  ["Take ", /Take (\d+) from (\d+):\n(\d+) - (\d+)/g, ([b, a, c, d]) => a === c && b === d],
  [
    "Begin with ",
    /Begin with the (\d+):\n(\d+) \+ (\d+)/g,
    ([n, a, b]) => n === a && Number(a) >= Number(b),
  ],
  ["ump ", /jump (\d+)[^:]*:\n\d+ [+-] (\d+)/gi, ([jump, n]) => jump === n],
  [" needs ", /(\d+) needs (\d+) more to make (\d+)/g, adds],
  [" more than ", /(\d+) is (\d+) more than (\d+)/g, ([sum, a, b]) => adds([a, b, sum])],
  [" less than ", /(\d+) is (\d+) less than (\d+)/g, ([a, b, sum]) => adds([a, b, sum])],
  [" is ", /(\d+) is (\d+) and (\d+)\./g, ([sum, a, b]) => adds([a, b, sum])],
  [
    " between ",
    new RegExp(`${n} is between ${n} and ${n}`, "g"),
    ([a, low, high]) => Number(low) < Number(a) && Number(a) < Number(high),
  ],
  [
    " greater than ",
    new RegExp(`${n} is greater than ${n}`, "g"),
    ([a, b]) => Number(a) > Number(b),
  ],
  [" less than ", new RegExp(`${n} is less than ${n}`, "g"), ([a, b]) => Number(a) < Number(b)],
  [" equal to ", new RegExp(`${n} is equal to ${n}`, "g"), ([a, b]) => Number(a) === Number(b)],
  [" < ", new RegExp(`${n} < ${n}`, "g"), ([a, b]) => Number(a) < Number(b)],
  [" > ", new RegExp(`${n} > ${n}`, "g"), ([a, b]) => Number(a) > Number(b)],
  [
    " than",
    /(\d+) (?:hundred|ten|one)s? is (more|less) than\s(\d+)/g,
    ([a, word, b]) => (word === "more" ? Number(a) > Number(b) : Number(a) < Number(b)),
  ],
  [
    " rows of ",
    /(\d+) rows of (\d+) is\s+(\d+(?: \+ \d+)*)/g,
    ([rows, inRow, sum]) => sum === Array(Number(rows)).fill(inRow).join(" + "),
  ],
  [
    " left over",
    /(\d+) makes (\d+) pairs?\s+with (none|1) left over/g,
    ([a, pairs, left]) => 2 * Number(pairs) + (left === "1" ? 1 : 0) === Number(a),
  ],
  ["is odd", /(\d+) is odd/g, ([a]) => Number(a) % 2 === 1],
  ["is even", /(\d+) is even/g, ([a]) => Number(a) % 2 === 0],
  [" is ", /(?:answer|missing number) is (\d+)\./g, ([a], answer) => a === answer],
  ["is true", /\bit is true/gi, (_, answer) => answer === "True"],
  ["is false", /\bit is false/gi, (_, answer) => answer === "False"],
  [" is not ", /(\d+) is not (\d+)/g, ([a, b]) => a !== b],
];

/** Statements in a hint that are false. `answer` is the right answer to the question. */
export function falseStatements(text: string, answer: string): string[] {
  // `9 + ? = 14` must be true with the answer in it.
  const hint = text.includes("?") ? text.replace(/(?<=^|\s)\?/g, answer) : text;
  const found: string[] = [];
  for (const [needed, pattern, isTrue] of CHECKS) {
    if (!hint.includes(needed)) continue;
    // `matchAll` would copy the pattern each time, which takes longer than the search.
    pattern.lastIndex = 0;
    for (let match = pattern.exec(hint); match; match = pattern.exec(hint))
      if (!isTrue(match.slice(1), answer)) found.push(match[0]);
  }
  if (!hint.includes("Both sides")) return found;
  const equal = hint.match(/Both sides are (\d+)/)?.[1];
  const values = [...hint.matchAll(/ = (\d+)/g)].map(([, value]) => value);
  if (equal && values.some((value) => value !== equal)) found.push(`Both sides are ${equal}`);
  return found;
}

const TEXT_FAULTS = [
  /[{}\\*☃[\]]/,
  /\$(?!\d| means dollars)/, // A dollar sign is right only in front of an amount.
  / {2}/,
  /\bis {2}|equal than|(?:greater|less) (?!than|is\b)\w/,
  /\b(?:[Tt]here are 1|1 (?:more |fewer |[a-z]+ )?(?!makes\b|less\b|is\b|leaves\b|ones\b)[a-z]+s)\b/,
  /undefined|NaN/,
];

/** Text that a player must never see: markup, double spaces, broken grammar. */
export function textFaults(text: string): string[] {
  return TEXT_FAULTS.flatMap((pattern) => text.match(pattern)?.[0] ?? []);
}

/** Many problems have the same hint, so each one is checked once. */
const checkedHints = new Map<string, string[]>();

/** False statements, bad text, and lines that are empty, too long or too many. */
export function hintFaults(hint: string, answer: number): string[] {
  const key = `${answer}|${hint}`;
  let faults = checkedHints.get(key);
  if (!faults) {
    const lines = hint.split("\n");
    faults = [
      ...falseStatements(hint, String(answer)),
      ...textFaults(hint),
      ...lines.filter((line) => !line || countLines(line) > 1),
      ...(lines.length > 4 ? [`${hint} is too long`] : []),
    ];
    checkedHints.set(key, faults);
  }
  return faults;
}

/** `38` is in "38 + 5", and not in "138". */
export function hasNumber(text: string, n: number): boolean {
  return text.match(/\d+/g)?.includes(String(n)) ?? false;
}
