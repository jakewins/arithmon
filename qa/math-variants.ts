/**
 * QA: shows every kind of problem that a skill makes, and checks that the text fits.
 *
 * Usage: npx tsx qa/math-variants.ts <standard> [...]     for example 1.OA.C.6 K.OA.A.5
 *
 * For each variant and widget it shows the longest of 2,000 sampled questions and saves
 * `qa/screenshots/math-<standard>-<variant>-<widget>.png`, then the same name with `-hint` (last
 * hint open) and `-wrong` (after a wrong answer). It exits with 1 if visible text goes outside
 * the panel or overlaps other text; it checks every hint. Sampling is seeded, so two runs show
 * the same problems. It does not open the dropdown list.
 */
import type { Browser, Page } from "@playwright/test";
import type { GameObjects } from "phaser";
import type { PerseusProblem, ProblemWidget } from "../src/game/data/problems";
import { SKILL_NODES, type SkillNode } from "../src/game/skilltree";
import { launchBrowser, openGame, screenshot, setupGame, showProblem } from "./harness";

const SAMPLES = 2000;
const MAX_PAGES = 4;
const PANEL: Box = { left: 8, right: 248, top: 6, bottom: 138 };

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
}

interface VariantReport {
  name: string;
  question: string;
  faults: string[];
  notes: string[];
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

/** The problem with the longest question for each variant and widget pair. */
function longestProblems(node: SkillNode): PerseusProblem[] {
  seedRandom(1);
  const longest = new Map<string, PerseusProblem>();
  for (let i = 0; i < SAMPLES; i++) {
    const problem = node.generate();
    const key = `${problem.variant}-${widgetOf(problem).type}`;
    const best = longest.get(key);
    if (!best || problem.question.content.length > best.question.content.length) {
      longest.set(key, problem);
    }
  }
  return [...longest.values()];
}

/** A wrong answer, in the form that `A.typeAnswer` takes for the widget. */
function wrongAnswer(widget: ProblemWidget): string {
  switch (widget.type) {
    case "numeric-input":
      return String(widget.options.answers[0].value + 1);
    case "dual-input": {
      const [first, second] = widget.options.answers;
      return `${first.value},${second.value + 1}`;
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
    const texts = scene.children.list.filter(
      (object): object is GameObjects.Text =>
        object.type === "Text" && (object as GameObjects.Text).visible,
    );
    return texts.flatMap((object) => {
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
      return [{ text: object.text.replace(/\s+/g, " "), letters, painted }];
    });
  });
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
  return [...outside, ...overlapping];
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

/** Presses HINT once. Returns false if that changes no text. */
async function pressHint(page: Page): Promise<boolean> {
  const before = await textsOnScreen(page);
  await page.evaluate(() => {
    const { list } = window.A!.getActiveScene()!.children;
    list.find((object) => (object as GameObjects.Text).text === "? HINT")?.emit("pointerdown");
  });
  return JSON.stringify(before) !== JSON.stringify(await textsOnScreen(page));
}

async function checkProblem(
  page: Page,
  standard: string,
  problem: PerseusProblem,
): Promise<VariantReport> {
  const widget = widgetOf(problem);
  const name = `math-${standard}-${problem.variant}-${widget.type}`;
  const faults: string[] = [];
  const notes: string[] = [];
  const check = async (state: string) => {
    faults.push(...layoutFaults(await textsOnScreen(page)).map((fault) => `${state}: ${fault}`));
  };
  const capture = async (suffix: string) => {
    // The canvas shows a change one frame later.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    await screenshot(page, name + suffix);
  };

  await showProblem(page, problem);
  await check("question");
  await capture("");
  let hintsShown = 0;
  while (hintsShown < problem.hints.length && (await pressHint(page))) {
    hintsShown++;
    await check(`hint ${hintsShown}`);
  }
  if (hintsShown > 0) await capture("-hint");
  if (hintsShown < problem.hints.length) {
    notes.push(`${hintsShown} of ${problem.hints.length} hints show`);
  }
  await closeProblem(page);

  await showProblem(page, problem);
  await page.evaluate((text) => {
    window.A!.typeAnswer(text);
    window.A!.submitAnswer();
  }, wrongAnswer(widget));
  await check("wrong answer");
  await capture("-wrong");
  await closeProblem(page);

  return { name, question: problem.question.content, faults, notes };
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
  const known = SKILL_NODES.map((node) => node.id).join(" ");
  const nodes = process.argv.slice(2).map((standard) => {
    const node = SKILL_NODES.find(({ id }) => id === standard);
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
    for (const { name, question, faults, notes } of reports) {
      console.log(`${faults.length === 0 ? "ok  " : "FAIL"} ${name}  ${JSON.stringify(question)}`);
      for (const line of [...faults, ...notes.map((note) => `note: ${note}`)]) {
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
