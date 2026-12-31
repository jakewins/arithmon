/**
 * QA: the math screen counts each key press once, even if many arrive in one frame.
 *
 * Usage: npx tsx qa/math-keys.ts [part/parts]
 *
 * All cases take about 2 minutes. With 1/3, 2/3 and 3/3 side by side, each run takes a third of them.
 *
 * Every widget gets the same keys in three ways: all in one frame, one event per frame, and
 * real keys while each frame takes 150 ms. The submitted answer must be the same each time,
 * and Tab must never reach the browser, which would move the focus out of the game.
 */
import type { Browser, Page } from "@playwright/test";
import type { NumberLineWidget, ProblemWidget } from "../src/game/data/problems";
import { launchBrowser, openGame, setupGame, showProblem } from "./harness";

interface KeyCase {
  name: string;
  widget: ProblemWidget;
  /** `"ArrowRight*4"` holds the key: one press and three repeats. `"Space"` is the space bar. */
  keys: string[];
  answer: unknown;
}

const KEY_CODES: Record<string, number> = {
  Backspace: 8,
  Tab: 9,
  Enter: 13,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
};

const NUMERIC: ProblemWidget = {
  type: "numeric-input",
  options: { answers: [{ value: 29, status: "correct" }] },
};
const TWO_BOXES: ProblemWidget = {
  type: "multi-input",
  options: {
    fields: [
      { label: "tens", answer: 1 },
      { label: "ones", answer: 7 },
    ],
  },
};
const THREE_BOXES: ProblemWidget = {
  type: "multi-input",
  options: {
    fields: [
      { label: "hundreds", answer: 7 },
      { label: "tens", answer: 0 },
      { label: "ones", answer: 6 },
    ],
  },
};

/** Each row: the box input, keys with a space between them, and the answer. */
const BOX_KEYS: [ProblemWidget, string, string][] = [
  [TWO_BOXES, "1 Tab 7 Enter", "1,7"],
  [TWO_BOXES, "1 Enter 7 Enter", "1,7"],
  [THREE_BOXES, "7 ArrowRight 0 ArrowRight 6 Enter", "7,0,6"],
  // Round both ends.
  [THREE_BOXES, "ArrowLeft 6 ArrowRight 7 ArrowRight 0 ArrowRight Enter", "7,0,6"],
  // Not sent with a box empty: goes to that box.
  [THREE_BOXES, "7 Tab Tab 6 Enter 0 Enter Enter", "7,0,6"],
  [THREE_BOXES, "7 Tab 5 Backspace 0 Backspace Backspace 0 Tab 6 Enter", "7,0,6"],
  // Enter in an empty box stays there, except in the last one.
  [TWO_BOXES, "Enter 1 Enter Enter 7 Enter", "1,7"],
  [THREE_BOXES, "7 Enter Enter 0 Enter 6 Enter", "7,0,6"],
  // A held Enter goes on by one box only.
  [THREE_BOXES, "7 Enter*5 0 Enter*5 6 Enter*5", "7,0,6"],
  // The space bar does the same as Enter.
  [TWO_BOXES, "Space 1 Space 7 Space", "1,7"],
  [THREE_BOXES, "7 Space*5 0 Space*5 6 Space*5", "7,0,6"],
  // The second tap on a hint does not go on to the next box (STORY-0551).
  [THREE_BOXES, "7 h Tab*3 Tab 0 h Enter*3 Enter Tab 6 Enter", "7,0,6"],
];
const NUMBER_LINE: ProblemWidget = {
  type: "number-line",
  options: { range: [0, 20], step: 1, labelStep: 5, answer: 3 },
};
const CHOICES = ["one", "two", "three", "four"].map((content, i) => ({
  content,
  correct: i === 2,
}));
const LONG_CHOICES = CHOICES.map(({ content, correct }) => ({
  content: `number ${content} of 4`,
  correct,
}));

/** Short choices stand in two columns, long ones in one. Each row: choices, keys, answer. */
const RADIO_MOVES: [typeof CHOICES, string, string][] = [
  [CHOICES.slice(0, 2), "Right", "two"],
  [CHOICES.slice(0, 2), "Down", "two"],
  [CHOICES.slice(0, 2), "Left Up", "one"],
  [CHOICES.slice(0, 3), "Right", "two"],
  [CHOICES.slice(0, 3), "Right Down", "three"],
  [CHOICES.slice(0, 3), "Up", "three"],
  [CHOICES.slice(0, 3), "Down Down", "one"],
  [CHOICES, "Right", "two"],
  [CHOICES, "Down", "three"],
  [CHOICES, "Right Down", "four"],
  [CHOICES, "Left Up", "two"],
  [LONG_CHOICES, "Down Right", "number three of 4"],
  [LONG_CHOICES, "Up", "number four of 4"],
];

const LINE_20_40: NumberLineWidget = {
  type: "number-line",
  options: { range: [20, 40], step: 1, labelStep: 5, start: 29, answer: 39 },
};
const LINE_0_100: NumberLineWidget = {
  type: "number-line",
  options: { range: [0, 100], step: 10, labelStep: 10, answer: 70 },
};

/** Up and Down go one label step and stop at the ends. */
const LINE_MOVES: [NumberLineWidget, string, number][] = [
  [LINE_20_40, "Up Up", 39],
  [LINE_20_40, "Up Up Up Left", 39],
  [LINE_20_40, "Down Down", 20],
  [LINE_20_40, "Down Right", 25],
  [LINE_0_100, "Up Up Right", 30],
  [LINE_0_100, "Down Up", 10],
];

const CASES: KeyCase[] = [
  { name: "numeric input", widget: NUMERIC, keys: ["2", "9", "Enter"], answer: "29" },
  { name: "numeric input, Space", widget: NUMERIC, keys: ["2", "9", "Space"], answer: "29" },
  { name: "empty input, Space", widget: NUMERIC, keys: ["Space", "2", "Space"], answer: "2" },
  { name: "same digit", widget: NUMERIC, keys: ["1", "1", "Enter"], answer: "11" },
  {
    name: "backspace",
    widget: NUMERIC,
    keys: ["2", "9", "Backspace", "5", "Enter"],
    answer: "25",
  },
  ...BOX_KEYS.map(
    ([widget, keys, answer]): KeyCase => ({
      name: `boxes for ${answer}, ${keys}`,
      widget,
      keys: keys.split(" "),
      answer,
    }),
  ),
  {
    name: "radio",
    widget: { type: "radio", options: { choices: CHOICES } },
    keys: ["ArrowDown", "Enter"],
    answer: "three",
  },
  ...RADIO_MOVES.map(
    ([choices, moves, answer]): KeyCase => ({
      name: `radio with ${choices.length} choices, ${moves}`,
      widget: { type: "radio", options: { choices } },
      keys: [...moves.split(" ").map((direction) => `Arrow${direction}`), "Enter"],
      answer,
    }),
  ),
  {
    name: "comparison",
    widget: { type: "comparison", options: { left: "12", right: "45", answer: "<" } },
    keys: ["ArrowRight", "ArrowRight", "ArrowLeft", "Enter"],
    answer: "=",
  },
  {
    name: "dropdown",
    widget: { type: "dropdown", options: { placeholder: "choose", choices: CHOICES } },
    keys: ["ArrowDown", "ArrowDown", "Enter"],
    answer: "two",
  },
  {
    name: "number line",
    widget: NUMBER_LINE,
    keys: ["ArrowRight", "ArrowRight", "ArrowRight", "Enter"],
    answer: 3,
  },
  {
    name: "number line, Space",
    widget: NUMBER_LINE,
    keys: ["ArrowRight", "ArrowRight", "ArrowRight", "Space"],
    answer: 3,
  },
  {
    name: "number line with a jump, not sent before the marker moves",
    widget: {
      type: "number-line",
      options: { range: [0, 20], step: 1, labelStep: 5, showsJump: true, start: 8, answer: 13 },
    },
    keys: ["Enter", "ArrowUp", "Enter"],
    answer: 13,
  },
  {
    name: "keys that close a hint",
    widget: NUMERIC,
    keys: ["2", "h", "Enter*4", "9", "Enter"],
    answer: "29",
  },
  {
    name: "Space that closes a hint",
    widget: NUMERIC,
    keys: ["2", "h", "Space*4", "9", "Space"],
    answer: "29",
  },
  { name: "digit on an open hint", widget: NUMERIC, keys: ["2", "h", "9", "Enter"], answer: "29" },
  {
    name: "held Tab on an open hint",
    widget: TWO_BOXES,
    keys: ["1", "h", "Tab*3", "Tab", "7", "Enter"],
    answer: "1,7",
  },
  ...LINE_MOVES.map(
    ([widget, moves, answer]): KeyCase => ({
      name: `number line from ${widget.options.start ?? widget.options.range[0]}, ${moves}`,
      widget,
      keys: [...moves.split(" ").map((direction) => `Arrow${direction}`), "Enter"],
      answer,
    }),
  ),
  { name: "held key", widget: NUMBER_LINE, keys: ["ArrowRight*4", "Enter"], answer: 4 },
];

/** The cases of one part, such as "2/3". Each case is in exactly one part. */
function casesOf(part: string): KeyCase[] {
  const [index, count] = part.split("/").map(Number);
  const isGood = /^\d+\/\d+$/.test(part) && index >= 1 && index <= count && count <= CASES.length;
  if (!isGood) throw new Error(`"${part}" is not a part, such as 1/3`);
  return CASES.filter((_, i) => i % count === index - 1);
}

interface KeyStep {
  type: "keydown" | "keyup";
  key: string;
  keyCode: number;
  repeat: boolean;
}

function toSteps(keys: string[]): KeyStep[] {
  return keys.flatMap((entry) => {
    const [name, count = "1"] = entry.split("*");
    const key = name === "Space" ? " " : name;
    const keyCode = KEY_CODES[key] ?? key.charCodeAt(0);
    const downs = Array.from({ length: Number(count) }, (_, i) => ({
      type: "keydown" as const,
      key,
      keyCode,
      repeat: i > 0,
    }));
    return [...downs, { type: "keyup" as const, key, keyCode, repeat: false }];
  });
}

/**
 * Sends the events from inside the page, so no frame can run between them. The gap gives each
 * its own timestamp: Phaser drops a repeat with the timestamp of the one before.
 */
async function sendInOneFrame(page: Page, steps: KeyStep[]): Promise<void> {
  await page.evaluate((all) => {
    for (const { type, ...init } of all) {
      window.dispatchEvent(new KeyboardEvent(type, { ...init, cancelable: true }));
      const end = performance.now() + 1;
      while (performance.now() < end);
    }
  }, steps);
}

async function sendOnePerFrame(page: Page, steps: KeyStep[]): Promise<void> {
  await page.evaluate(async (all) => {
    for (const { type, ...init } of all) {
      window.dispatchEvent(new KeyboardEvent(type, { ...init, cancelable: true }));
      for (let i = 0; i < 2; i++) await new Promise((done) => requestAnimationFrame(done));
    }
  }, steps);
}

async function sendRealKeys(page: Page, steps: KeyStep[]): Promise<void> {
  // Playwright marks a second `down` without an `up` as a repeat.
  await Promise.all(
    steps.map(async ({ type, key }, i) => {
      await new Promise((done) => setTimeout(done, i * 10));
      await (type === "keydown" ? page.keyboard.down(key) : page.keyboard.up(key));
    }),
  );
}

async function slowDownFrames(page: Page): Promise<void> {
  await page.evaluate(() => {
    const stall = () => {
      const end = performance.now() + 150;
      while (performance.now() < end);
      requestAnimationFrame(stall);
    };
    requestAnimationFrame(stall);
  });
}

async function answerTo(
  page: Page,
  keyCase: KeyCase,
  send: (page: Page, steps: KeyStep[]) => Promise<void>,
): Promise<unknown> {
  await page.evaluate(() => window.A!.clearEvents());
  await showProblem(page, {
    id: "qa-keys",
    standard: "QA",
    variant: "qa",
    question: { content: "What is the answer?", widgets: { answer: keyCase.widget } },
    hints: [{ content: "Count on." }],
  });
  await send(page, toSteps(keyCase.keys));
  const eventOf = (type: string) =>
    page
      .waitForFunction((t) => window.A!.events.find((e) => e.type === t), type, { timeout: 60_000 })
      .then((handle) => handle.jsonValue());
  const answered = await eventOf("math_problem_answered");
  await eventOf("scene_stopped");
  return answered?.data.answer;
}

async function countFailures(
  browser: Browser,
  cases: KeyCase[],
  way: string,
  send: (page: Page, steps: KeyStep[]) => Promise<void>,
  prepare?: (page: Page) => Promise<void>,
): Promise<number> {
  const { page, assertNoErrors } = await openGame(browser);
  await setupGame(page);
  await prepare?.(page);
  await page.evaluate(() => {
    // Runs after the game's own listener.
    window.addEventListener("keydown", ({ key, defaultPrevented }) => {
      if (key === "Tab" && !defaultPrevented) document.body.dataset.lostTab = "yes";
    });
  });
  let failures = 0;
  for (const keyCase of cases) {
    const got = await answerTo(page, keyCase, send);
    const ok = JSON.stringify(got) === JSON.stringify(keyCase.answer);
    if (!ok) failures++;
    const result = `answered ${JSON.stringify(got)}, expected ${JSON.stringify(keyCase.answer)}`;
    console.log(`${ok ? "ok  " : "FAIL"} ${way}: ${keyCase.name} ${result}`);
  }
  if (await page.evaluate(() => document.body.dataset.lostTab)) {
    failures++;
    console.log(`FAIL ${way}: Tab reached the browser`);
  }
  assertNoErrors();
  return failures;
}

async function main() {
  const part = process.argv[2] ?? "1/1";
  const cases = casesOf(part);
  const browser = await launchBrowser();
  try {
    const failures = await Promise.all([
      countFailures(browser, cases, "one frame", sendInOneFrame),
      countFailures(browser, cases, "one per frame", sendOnePerFrame),
      countFailures(browser, cases, "slow frames", sendRealKeys, slowDownFrames),
    ]);
    const total = failures.reduce((sum, n) => sum + n, 0);
    const checked = `part ${part}, ${cases.length} of ${CASES.length} cases`;
    console.log(total === 0 ? `PASS: ${checked}` : `FAIL: ${total} faults in ${checked}`);
    process.exitCode = total === 0 ? 0 : 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
