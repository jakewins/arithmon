/**
 * QA: shows every kind of problem that a skill makes, and checks that the text fits.
 *
 * Usage: npx tsx qa/math-variants.ts <standard> [...]     for example 1.OA.C.6 K.OA.A.5
 * `three-boxes` is a stand-in for a widget that no skill uses yet.
 *
 * For each variant and widget it shows the longest of 2,000 sampled questions (with a picture,
 * the one with the most rows, then objects) and saves
 * `qa/screenshots/math-<standard>-<variant>-<widget>.png`, then the same name with `-list` (open
 * dropdown), `-hint` (longest hint open) and `-wrong` (after one hint and a wrong answer). It
 * exits with 1 if visible text goes outside the panel, overlaps other text, is wider than the
 * box or button it is in, or takes the place of the feedback line. It also fails if two buttons
 * overlap, a line ends inside a sum, the mouse or the H key does not open every hint, a click
 * does not close it, an open hint covers the question, or the feedback does not say the right
 * answer. A picture must be clear of all text, boxes and buttons, and its objects of each other,
 * also with a hint open, and each object must have pixels. Without a hint or an open list, nothing
 * may cover a button. Sampling is seeded, so two runs show the same problems.
 */
import type { Browser, Page } from "@playwright/test";
import type { GameObjects } from "phaser";
import {
  gradeProblem,
  toDisplayText,
  type PerseusProblem,
  type ProblemWidget,
} from "../src/game/data/problems";
import { SKILL_NODES } from "../src/game/skilltree";
import { SCREEN_H, SCREEN_W } from "../src/game/screen";
import { getState, launchBrowser, openGame, screenshot, setupGame, showProblem } from "./harness";

const SAMPLES = 2000;
const MAX_PAGES = 4;
const PANEL: Box = { left: 8, right: 248, top: 6, bottom: 138 };
/** The question and the widget end here. Below is the feedback line. */
const WIDGET_BOTTOM = 120;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface TextOnScreen {
  text: string;
  /** Around the letters only. */
  letters: Box;
  /** Around the letters, or around the background color if the text has one. */
  painted: Box;
  /** The filled rectangle directly behind the text. */
  container: Box | null;
  /** As wrapped on the screen. */
  lines: string[];
  /** The text is wider than its own fixed width, so its ends are cut off. */
  cutOff: boolean;
}

interface Checked {
  id: string;
  generate: () => PerseusProblem;
}

const THREE_BOXES: Checked = {
  id: "three-boxes",
  generate: () => ({
    id: "qa-three-boxes",
    standard: "QA",
    variant: "qa",
    question: {
      content: "**How many hundreds, tens and ones in $706$?**\n\n[[☃ multi-input 1]]",
      widgets: {
        "multi-input 1": {
          type: "multi-input",
          options: {
            fields: [
              { label: "hundreds", answer: 7 },
              { label: "tens", answer: 0 },
              { label: "ones", answer: 6 },
            ],
          },
        },
      },
    },
    hints: [
      { content: "The first digit is hundreds." },
      { content: "$706$ is $7$ hundreds, $0$ tens and $6$ ones." },
    ],
  }),
};

const CHECKED: Checked[] = [...SKILL_NODES, THREE_BOXES];

interface VariantReport {
  name: string;
  question: string;
  faults: string[];
}

/** Makes `Math.random` repeatable (mulberry32). */
function seedRandom(seed: number): void {
  let state = seed;
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function widgetOf(problem: PerseusProblem): ProblemWidget {
  return Object.values(problem.question.widgets)[0];
}

/** The problem with the largest picture, longest question, then answer, for each variant and widget. */
function longestProblems(node: Checked): PerseusProblem[] {
  seedRandom(1);
  const lengthOf = (problem: PerseusProblem) => {
    const answer = [gradeProblem(problem, NaN).expected].flat().join(", ");
    const { figure, content } = problem.question;
    const [rows, objects] =
      figure?.type === "array"
        ? [figure.rows, figure.rows * figure.columns]
        : [0, figure?.count ?? 0];
    const parts = [rows, objects, toDisplayText(content).length, toDisplayText(answer).length];
    return parts.reduce((sum, part) => sum * 1000 + part, 0);
  };
  const longest = new Map<string, PerseusProblem>();
  for (let i = 0; i < SAMPLES; i++) {
    const problem = node.generate();
    const key = `${problem.variant}-${widgetOf(problem).type}`;
    const best = longest.get(key);
    if (!best || lengthOf(problem) > lengthOf(best)) longest.set(key, problem);
  }
  return [...longest.values()];
}

/** A wrong answer, in the form that `A.typeAnswer` takes for the widget. */
function wrongAnswer(widget: ProblemWidget): string {
  switch (widget.type) {
    case "numeric-input":
      return String(widget.options.answers[0].value + 1);
    case "multi-input": {
      const answers = widget.options.fields.map((field) => field.answer);
      return [...answers.slice(0, -1), answers[answers.length - 1] + 1].join(",");
    }
    case "radio":
    case "dropdown":
      return String(widget.options.choices.findIndex((choice) => !choice.correct));
    case "comparison":
      return widget.options.answer === ">" ? "1" : "0";
    case "number-line": {
      const { range, answer } = widget.options;
      return String(answer === range[0] ? range[1] : range[0]);
    }
  }
}

async function textsOnScreen(page: Page): Promise<TextOnScreen[]> {
  return page.evaluate(() => {
    const scene = window.A!.getActiveScene()!;
    // In the order that the scene draws them.
    const drawn = [...scene.children.list].sort(
      (a, b) => (a as GameObjects.Text).depth - (b as GameObjects.Text).depth,
    );
    const isText = (object: GameObjects.GameObject): object is GameObjects.Text =>
      object.type === "Text" && (object as GameObjects.Text).visible;
    const isFilled = (object: GameObjects.GameObject): object is GameObjects.Rectangle =>
      object.type === "Rectangle" &&
      (object as GameObjects.Rectangle).visible &&
      (object as GameObjects.Rectangle).fillAlpha > 0;
    const boxesAround = (text: GameObjects.Text, objects: GameObjects.GameObject[]) =>
      objects
        .filter(isFilled)
        .map((rectangle) => rectangle.getBounds())
        .filter((box) => box.contains(text.getBounds().centerX, text.getBounds().centerY));

    return drawn.flatMap((object, index) => {
      if (!isText(object)) return [];
      // An open dropdown list hides what is behind it.
      if (boxesAround(object, drawn.slice(index + 1)).length > 0) return [];
      const { width, height } = object.canvas;
      const pixels = object.canvas.getContext("2d")!.getImageData(0, 0, width, height).data;
      const background = parseInt((object.style.backgroundColor || "#0").slice(1), 16);
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < pixels.length; i += 4) {
        const color = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
        const isBackground = object.style.backgroundColor && color === background;
        if (pixels[i + 3] < 128 || isBackground) continue;
        xs.push((i / 4) % width);
        ys.push(Math.floor(i / 4 / width));
      }
      if (xs.length === 0) return [];

      const bounds = object.getBounds();
      const scale = bounds.width / width;
      const min = (values: number[]) => values.reduce((a, b) => Math.min(a, b));
      const max = (values: number[]) => values.reduce((a, b) => Math.max(a, b));
      const letters = {
        left: bounds.x + min(xs) * scale,
        right: bounds.x + (max(xs) + 1) * scale,
        top: bounds.y + min(ys) * scale,
        bottom: bounds.y + (max(ys) + 1) * scale,
      };
      const { left, right, top, bottom } = bounds;
      const painted = object.style.backgroundColor ? { left, right, top, bottom } : letters;
      const box = boxesAround(object, drawn.slice(0, index)).at(-1);
      const container = box
        ? { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
        : null;

      const { fixedWidth } = object.style;
      const { left: padLeft, right: padRight } = object.padding as { left: number; right: number };
      object.style.syncFont(object.canvas, object.context);
      const lines = object.getWrappedText();
      const widest = Math.max(...lines.map((line) => object.context.measureText(line).width));
      const cutOff = fixedWidth > 0 && widest > fixedWidth - padLeft - padRight;
      const text = object.text.replace(/\s+/g, " ");
      return [{ text, letters, painted, container, lines, cutOff }];
    });
  });
}

/** Pairs of buttons that touch each other, also where their letters are clear. */
async function buttonFaults(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const objects = window.A!.getActiveScene()!.children.list as GameObjects.Text[];
    const buttons = objects.filter(
      ({ visible, input, type, style, fillAlpha }: GameObjects.Text & { fillAlpha?: number }) =>
        visible && input?.enabled && (type === "Text" ? style.backgroundColor : fillAlpha),
    );
    const nameOf = (button: GameObjects.Text) => button.text ?? "a box";
    return buttons.flatMap((a, i) =>
      buttons.slice(i + 1).flatMap((b) => {
        const [boxA, boxB] = [a.getBounds(), b.getBounds()];
        // An open dropdown list is above the buttons that it covers.
        const isApart =
          a.depth !== b.depth ||
          boxA.right <= boxB.left ||
          boxB.right <= boxA.left ||
          boxA.bottom <= boxB.top ||
          boxB.bottom <= boxA.top;
        return isApart ? [] : [`buttons overlap: "${nameOf(a)}" and "${nameOf(b)}"`];
      }),
    );
  });
}

/** Buttons with something solid on top of them. Not for an open hint or list, which cover them. */
async function coveredButtons(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    type Drawn = GameObjects.Text & { fillAlpha?: number };
    const drawn = (window.A!.getActiveScene()!.children.list as Drawn[])
      .filter(({ visible }) => visible)
      .sort((a, b) => a.depth - b.depth);
    const isSolid = ({ type, style, fillAlpha }: Drawn) =>
      type === "Image" || (type === "Text" ? style.backgroundColor : fillAlpha);
    return drawn.flatMap((button, i) => {
      if (!button.input?.enabled || !isSolid(button)) return [];
      const a = button.getBounds();
      const isCovered = drawn.slice(i + 1).some((other) => {
        const b = other.getBounds();
        const isApart =
          a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        return isSolid(other) && !isApart;
      });
      return isCovered ? [`"${button.text ?? "a box"}" is covered`] : [];
    });
  });
}

/** Objects of a picture that are hidden, outside the panel, or touch something else. */
async function figureFaults(page: Page, problem: PerseusProblem): Promise<string[]> {
  const { figure } = problem.question;
  if (!figure) return [];
  const { objects, others, empty } = await page.evaluate(() => {
    const drawn = window.A!.getActiveScene()!.children.list as GameObjects.Text[];
    const visible = drawn.filter((object) => object.visible);
    const boxOf = (object: GameObjects.Text) => {
      const { left, right, top, bottom } = object.getBounds();
      return { left, right, top, bottom, name: object.text ? `"${object.text}"` : "a box" };
    };
    const isFigure = (object: GameObjects.Text) => object.type === "Image";
    const isSolid = (object: GameObjects.Text & { fillAlpha?: number }) =>
      object.type === "Text" ? object.text !== "" : object.fillAlpha !== 0;
    // The panel of the scene is behind all.
    const isPanel = (object: GameObjects.Text) => object === visible[0];
    return {
      objects: visible.filter(isFigure).map(boxOf),
      others: visible
        .filter((object) => !isFigure(object) && !isPanel(object) && isSolid(object))
        .map(boxOf),
      empty: visible.filter(isFigure).filter((object) => {
        const { source } = object.texture;
        const canvas = source[0].image as HTMLCanvasElement;
        const { width, height } = canvas;
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
        return object.alpha === 0 || data.every((value, i) => i % 4 !== 3 || value === 0);
      }).length,
    };
  });
  const count = figure.type === "array" ? figure.rows * figure.columns : figure.count;
  const faults = objects.length === count ? [] : [`picture has ${objects.length}, not ${count}`];
  if (empty > 0) faults.push(`${empty} objects of the picture cannot be seen`);
  const isOutside = ({ left, right, top, bottom }: Box) =>
    left < PANEL.left || right > PANEL.right || top < PANEL.top || bottom > PANEL.bottom;
  if (objects.some(isOutside)) faults.push("picture goes outside the panel");
  if (objects.some((a, i) => objects.slice(i + 1).some((b) => overlaps(a, b)))) {
    faults.push("objects of the picture overlap");
  }
  const covered = others.filter((other) => objects.some((object) => overlaps(object, other)));
  return [...faults, ...covered.map(({ name }) => `picture overlaps ${name}`)];
}

function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function layoutFaults(texts: TextOnScreen[]): string[] {
  const outside = texts
    .filter(
      ({ letters }) =>
        letters.left < PANEL.left ||
        letters.right > PANEL.right ||
        letters.top < PANEL.top ||
        letters.bottom > PANEL.bottom,
    )
    .map(({ text, letters: { left, right, top, bottom } }) => {
      const [x1, x2, y1, y2] = [left, right, top, bottom].map(Math.round);
      return `outside the panel (x ${x1} to ${x2}, y ${y1} to ${y2}): "${text}"`;
    });
  const overlapping = texts.flatMap((a, i) =>
    texts
      .slice(i + 1)
      .filter((b) => overlaps(a.letters, b.painted) || overlaps(b.letters, a.painted))
      .map((b) => `overlap: "${a.text}" and "${b.text}"`),
  );
  const tooWide = texts
    .filter(
      ({ letters, container, cutOff }) =>
        cutOff || (container && (letters.left < container.left || letters.right > container.right)),
    )
    .map(({ text }) => `wider than its box: "${text}"`);
  const broken = texts
    .filter(({ lines }) =>
      lines.some((line, i) => {
        const next = lines[i + 1]?.trim() ?? "";
        return next && (/\s[+\-=]$/.test(line.trim()) || /^[+\-=]\s/.test(next));
      }),
    )
    .map(({ text }) => `a line ends inside a sum: "${text}"`);
  return [...outside, ...overlapping, ...tooWide, ...broken];
}

/** Closes the problem now. After an answer the scene would take 2 seconds. */
async function closeProblem(page: Page): Promise<void> {
  await page.evaluate(() => {
    const { scene } = window.A!.getActiveScene()!;
    scene.stop("MathProblemScene");
    scene.resume("OverworldScene");
  });
  await page.waitForFunction(() => window.A!.getActiveScene()?.scene.key === "OverworldScene");
}

/** Opens the dropdown list with a click on its box, the only rectangle that takes clicks. */
async function openDropdown(page: Page): Promise<void> {
  await page.evaluate(() => {
    const { list } = window.A!.getActiveScene()!.children;
    list
      .find((object) => object.type === "Rectangle" && object.input?.enabled)!
      .emit("pointerdown");
  });
}

/** Clicks with the mouse at a point of the 256x144 screen. */
async function clickAt(page: Page, x: number, y: number): Promise<void> {
  const canvas = (await page.locator("canvas").boundingBox())!;
  await page.mouse.click(
    canvas.x + (x / SCREEN_W) * canvas.width,
    canvas.y + (y / SCREEN_H) * canvas.height,
  );
}

async function clickHint(page: Page): Promise<void> {
  const { x, y } = await page.evaluate(() => {
    const { list } = window.A!.getActiveScene()!.children;
    const button = list.find((object) => (object as GameObjects.Text).text === "? HINT");
    const { centerX, centerY } = (button as GameObjects.Text).getBounds();
    return { x: centerX, y: centerY };
  });
  await clickAt(page, x, y);
}

/** Faults of an open hint: it must leave the question free, and stay inside its panel. */
function hintFaults(texts: TextOnScreen[], question: string, hint: string): string[] {
  const shown = texts.find(({ text }) => text === hint);
  if (!shown?.container) return [`"${hint}" is not on a panel`];
  const { container, letters } = shown;
  const faults: string[] = [];
  const questionText = texts.find(({ text }) => text === question);
  if (!questionText) faults.push("question is hidden");
  else if (overlaps(questionText.letters, container)) faults.push("panel covers the question");
  if (letters.top < container.top || letters.bottom > container.bottom) {
    faults.push(`"${hint}" is higher than its panel`);
  }
  if (!texts.some(({ text }) => text.endsWith("ENTER: Close"))) faults.push("no key to close");
  // The title, the button, the question, the hint and the keys.
  if (texts.length !== 5) faults.push(`shows ${JSON.stringify(texts.map(({ text }) => text))}`);
  return faults;
}

/** Waits until the game shows the hint with this index, or no hint for null. */
async function waitForHint(page: Page, index: number | null): Promise<void> {
  await page.waitForFunction(
    (expected) => {
      const { mathProblem } = window.A!.getState() as { mathProblem: { openHint: number | null } };
      return mathProblem.openHint === expected;
    },
    index,
    { timeout: 30_000 },
  );
}

async function checkProblem(
  page: Page,
  standard: string,
  problem: PerseusProblem,
): Promise<VariantReport> {
  const widget = widgetOf(problem);
  const name = `math-${standard}-${problem.variant}-${widget.type}`;
  const faults: string[] = [];
  const question = toDisplayText(problem.question.content).replace(/\s+/g, " ");
  const check = async (state: string) => {
    const texts = await textsOnScreen(page);
    const found = [
      ...layoutFaults(texts),
      ...(await buttonFaults(page)),
      ...(await figureFaults(page, problem)),
    ];
    faults.push(...found.map((fault) => `${state}: ${fault}`));
    return texts;
  };
  const checkQuestion = async (state: string) => {
    const texts = await check(state);
    faults.push(...(await coveredButtons(page)).map((fault) => `${state}: ${fault}`));
    if (!texts.some(({ text }) => text === question)) faults.push(`${state}: question is hidden`);
    return texts;
  };
  const capture = async (suffix: string) => {
    // The canvas shows a change one frame later.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    await screenshot(page, name + suffix);
  };

  await showProblem(page, problem);
  for (const { text, painted } of await checkQuestion("question")) {
    if (painted.bottom <= WIDGET_BOTTOM) continue;
    faults.push(`question: "${text}" ends at y ${painted.bottom}, on the feedback line`);
  }
  await capture("");
  if (widget.type === "dropdown") {
    await openDropdown(page);
    await check("list");
    await capture("-list");
    for (const [i, { content }] of widget.options.choices.entries()) {
      await page.evaluate((text) => window.A!.typeAnswer(text), String(i));
      await check(`choice "${content}"`);
    }
  }
  const hints = problem.hints.map(({ content }) => toDisplayText(content).replace(/\s+/g, " "));
  const longestHint = hints.reduce((a, b) => (b.length > a.length ? b : a));
  for (const press of [clickHint, () => page.keyboard.press("h")]) {
    for (const [i, hint] of hints.entries()) {
      await press(page);
      await waitForHint(page, i);
      const texts = await check(`hint ${i + 1}`);
      faults.push(...hintFaults(texts, question, hint).map((f) => `hint ${i + 1}: ${f}`));
      if (hint === longestHint) await capture("-hint");
    }
  }
  // Must close the hint only, not press what is below it.
  await clickAt(page, SCREEN_W / 2, SCREEN_H / 2);
  await waitForHint(page, null);
  await checkQuestion("closed hint");
  const { mathProblem } = (await getState(page)) as { mathProblem: { resolved: boolean } };
  if (mathProblem.resolved) faults.push("closed hint: the click answered the problem");
  await closeProblem(page);

  await showProblem(page, problem);
  await clickHint(page);
  await waitForHint(page, 0);
  await page.evaluate((text) => {
    window.A!.typeAnswer(text);
    window.A!.submitAnswer();
  }, wrongAnswer(widget));
  const texts = await checkQuestion("wrong answer");
  const answer = toDisplayText([gradeProblem(problem, NaN).expected].flat().join(", "));
  if (!texts.some(({ text }) => text.endsWith(`It is ${answer}.`))) {
    faults.push(`wrong answer: the feedback does not say "${answer}"`);
  }
  await capture("-wrong");
  await closeProblem(page);

  return { name, question: problem.question.content, faults };
}

/** Checks the problems on a few pages of one browser. Keeps the order. */
async function checkAll(
  browser: Browser,
  jobs: { standard: string; problem: PerseusProblem }[],
): Promise<VariantReport[]> {
  const reports: VariantReport[] = [];
  let next = 0;
  const work = async () => {
    const { page, assertNoErrors } = await openGame(browser);
    await setupGame(page);
    while (next < jobs.length) {
      const index = next++;
      reports[index] = await checkProblem(page, jobs[index].standard, jobs[index].problem);
    }
    assertNoErrors();
  };
  await Promise.all(Array.from({ length: Math.min(MAX_PAGES, jobs.length) }, work));
  return reports;
}

async function main() {
  const known = CHECKED.map((node) => node.id).join(" ");
  const nodes = process.argv.slice(2).map((standard) => {
    const node = CHECKED.find(({ id }) => id === standard);
    if (!node) throw new Error(`No skill "${standard}". Skills: ${known}`);
    return node;
  });
  if (nodes.length === 0) throw new Error(`Give one or more skills: ${known}`);

  const jobs = nodes.flatMap((node) =>
    longestProblems(node).map((problem) => ({ standard: node.id, problem })),
  );
  const browser = await launchBrowser();
  try {
    const reports = await checkAll(browser, jobs);
    for (const { name, question, faults } of reports) {
      console.log(`${faults.length === 0 ? "ok  " : "FAIL"} ${name}  ${JSON.stringify(question)}`);
      for (const line of faults) {
        console.log(`       ${line}`);
      }
    }
    const failed = reports.filter(({ faults }) => faults.length > 0).length;
    console.log(`${failed} of ${reports.length} have layout faults`);
    process.exitCode = failed === 0 ? 0 : 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
