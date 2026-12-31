/**
 * QA: a key counts once, and only for a screen that the player could see (STORY-0404).
 *
 * Usage: npx tsx qa/menu-keys.ts
 *
 * In a slow frame a key can arrive after a menu opened and before it is drawn. This check sends ENTER
 * in just that moment, when each menu opens. Nothing in the menu may be chosen.
 * It also holds the key of RECHARGE down, taps three times on RECHARGE, HINT and a hint, types a name in one
 * frame, opens a question in slow frames, and walks up to a question with an arrow held.
 */
import type { Page } from "@playwright/test";
import type { ProblemWidget } from "../src/game/data/problems";
import { SCREEN_W } from "../src/game/screen";
import { launchBrowser, openGame, setupGame, waitForTaps } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

let failures = 0;

function check(what: string, isGood: boolean): void {
  if (!isGood) failures++;
  console.log(`${isGood ? "ok  " : "FAIL"} ${what}`);
}

const TAP = { delay: 40 };
const QUESTION = "s.eventEngine.running.map((e) => e.currentAction?.menu).find(Boolean)";

/** Reads something of a scene. `s` is the scene. */
function read(page: Page, scene: string, code: string): Promise<any> {
  return page.evaluate(
    ([key, body]) =>
      new Function("s", `return ${body}`)(window.A!.getActiveScene()!.scene.get(key)),
    [scene, code],
  );
}

/** Opens a menu and sends ENTER twice after `isReady` is true, but before the menu is drawn. */
async function pressUnseen(page: Page, scene: string, isReady: string, open: () => Promise<void>) {
  await page.evaluate(
    ([key, body]) => {
      const { game } = window.A!.getActiveScene()!.sys;
      const test = new Function("s", `return ${body}`);
      const send = () => {
        const s = game.scene.getScene(key);
        if (!s?.scene.isActive() || !test(s)) return;
        game.events.off("prerender", send);
        for (const type of ["keydown", "keyup", "keydown", "keyup"]) {
          const end = performance.now() + 1; // Phaser drops a second event with the same time.
          while (performance.now() < end);
          window.dispatchEvent(new KeyboardEvent(type, { key: "Enter", keyCode: 13 }));
        }
        document.body.dataset.sent = "yes";
      };
      delete document.body.dataset.sent;
      game.events.on("prerender", send);
    },
    [scene, isReady],
  );
  await open();
  await page.waitForFunction(() => document.body.dataset.sent);
  await page.waitForTimeout(400);
}

async function checkQuestions(page: Page): Promise<void> {
  const chosen = () =>
    page.evaluate(() => window.A!.events.filter((e) => e.type === "choice_selected").length);
  await pressUnseen(page, "CutsceneScene", `${QUESTION}?.openFor >= 0.2`, () =>
    page.keyboard.press("Enter", TAP),
  );
  check("the first question of a new game waits", (await chosen()) === 0);

  // Frames get slow all at once, as when a computer is busy.
  await page.evaluate(() => {
    const stall = () => {
      const end = performance.now() + 100;
      while (performance.now() < end);
      if (!document.body.dataset.calm) requestAnimationFrame(stall);
    };
    requestAnimationFrame(stall);
  });
  await page.keyboard.press("Enter", TAP);
  await page.waitForFunction(
    () => window.A!.events.filter((e) => e.type === "choice_presented").length === 2,
  );
  await page.waitForTimeout(600);
  await page.keyboard.press("Enter", TAP);
  await page.waitForTimeout(400);
  check("the second one is open after 0.6 s of slow frames", (await chosen()) === 2);
  await page.evaluate(() => (document.body.dataset.calm = "yes"));
}

const HELD: ProblemWidget[] = [
  {
    type: "radio",
    options: { choices: ["1", "2"].map((content, i) => ({ content, correct: i === 1 })) },
  },
  { type: "comparison", options: { left: "3", right: "5", answer: "<" } },
  { type: "number-line", options: { range: [0, 10], step: 1, labelStep: 5, answer: 4 } },
];

/** The first key comes while the window opens, the second when it is open. */
async function checkQuickDownEnter(page: Page): Promise<void> {
  const chosen = await page.evaluate(async () => {
    const bridge = window.A!;
    const chosenCount = () => bridge.events.filter((e) => e.type === "choice_selected").length;
    const press = (key: string, keyCode: number) => {
      for (const type of ["keydown", "keyup"]) {
        const end = performance.now() + 1; // Phaser drops a second event with the same time.
        while (performance.now() < end);
        window.dispatchEvent(new KeyboardEvent(type, { key, keyCode }));
      }
    };
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    bridge.clearEvents();
    const args = ["yes:no", "qa_answer"];
    (bridge.getActiveScene() as any).eventEngine.runActions("qa", [
      { type: "translated_dialog_choice", args },
    ]);
    while (!bridge.events.some((e) => e.type === "choice_presented")) await wait(5);
    await wait(120);
    press("ArrowDown", 40);
    await wait(150);
    press("Enter", 13);
    await wait(300);
    const afterPair = chosenCount();
    press("Enter", 13);
    await wait(300);
    return [afterPair, chosenCount()];
  });
  check("Down, lost while a question opens, takes the quick ENTER with it", chosen[0] === 0);
  check("the next ENTER answers", chosen[1] === 1);
}

/** A child who walks up to a question must not go to another answer by accident. */
async function checkArrowFromWalking(page: Page): Promise<void> {
  const selected = () => read(page, "OverworldScene", `${QUESTION}.selected`);
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(700);
  const args = '["yes:no:maybe", "qa_answer"]';
  await read(
    page,
    "OverworldScene",
    `s.eventEngine.runActions("qa", [{ type: "translated_dialog_choice", args: ${args} }])`,
  );
  await page.waitForTimeout(1200);
  const whileHeld = await selected();
  await page.keyboard.up("ArrowUp");
  await page.keyboard.press("ArrowUp", TAP);
  await page.waitForTimeout(100);
  const afterPress = await selected();
  check(
    "an arrow held from walking moves nothing, a new press does",
    whileHeld === 0 && afterPress === 2,
  );
  await page.evaluate(() => {
    const menu = (window.A!.getActiveScene() as any).eventEngine.running
      .map((e: any) => e.currentAction?.menu)
      .find(Boolean);
    let count = 0;
    const { moveBy } = menu;
    menu.moveBy = (step: number) => (count++, moveBy.call(menu, step));
    (window as any).countMoves = () => count;
  });
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(1000);
  await page.keyboard.up("ArrowDown");
  check(
    "an arrow held in the question repeats",
    (await page.evaluate(() => (window as any).countMoves())) > 5,
  );
  await page.keyboard.press("Enter", TAP);
  await page.waitForTimeout(400);
}

const countAnswers = (page: Page) =>
  page.evaluate(() => window.A!.events.filter((e) => e.type === "math_problem_answered").length);

/** Does not wait until the problem takes taps. */
async function openProblem(
  page: Page,
  widget: ProblemWidget,
  hints = ["Count on."],
): Promise<void> {
  await page.evaluate(
    ({ answer, hints }) =>
      window.A!.showProblem({
        id: "qa-keys",
        standard: "QA",
        variant: "qa",
        question: { content: "What is the answer?", widgets: { answer } },
        hints: hints.map((content) => ({ content })),
      }),
    { answer: widget, hints },
  );
}

async function clickText(page: Page, text: string): Promise<void> {
  const canvas = (await page.locator("canvas").boundingBox())!;
  const button = `s.children.list.find((o) => o.text === "${text}").getBounds()`;
  const { centerX, centerY } = await read(
    page,
    "MathProblemScene",
    `(({ centerX, centerY }) => ({ centerX, centerY }))(${button})`,
  );
  const zoom = canvas.width / SCREEN_W;
  await page.mouse.click(canvas.x + centerX * zoom, canvas.y + centerY * zoom, TAP);
}

async function checkHeldKey(page: Page, isManyTaps: boolean): Promise<void> {
  for (const widget of HELD) {
    await page.evaluate(() => window.A!.clearEvents());
    await page.keyboard.down("Shift"); // Any key first, so that the game has the focus.
    await page.keyboard.up("Shift");
    await page.keyboard.down("Enter");
    await openProblem(page, widget);
    if (isManyTaps) {
      await page.keyboard.up("Enter");
      await page.waitForTimeout(150);
      await page.keyboard.press("Enter", TAP);
      await page.waitForTimeout(150);
    }
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(40);
      await page.keyboard.down("Enter"); // A repeat, but the first one of many taps.
    }
    const whileHeld = await countAnswers(page);
    await page.keyboard.up("Enter");
    await page.keyboard.press("Enter", TAP);
    await page.waitForTimeout(100);
    check(
      `${widget.type}: ${isManyTaps ? "a third quick tap" : "a key from before"} does not answer, a new press does`,
      whileHeld === 0 && (await countAnswers(page)) === 1,
    );
    await page.waitForFunction(() => window.A!.events.some((e) => e.type === "scene_stopped"));
  }
}

/** The next quick taps must not go to what is below the hint. */
async function checkTapsOnHint(page: Page): Promise<void> {
  const taps = {
    ENTER: () => page.keyboard.press("Enter", TAP),
    mouse: () => clickText(page, "1"),
  };
  for (const [name, tap] of Object.entries(taps)) {
    await page.evaluate(() => window.A!.clearEvents());
    await openProblem(page, HELD[0]);
    await waitForTaps(page);
    await page.keyboard.press("h", TAP);
    await page.waitForTimeout(400);
    for (let i = 0; i < 3; i++) {
      await tap();
      await page.waitForTimeout(150);
    }
    const afterThree = await countAnswers(page);
    await waitForTaps(page);
    await tap();
    await page.waitForTimeout(100);
    check(
      `${name} three times on a hint only closes it, a new tap answers`,
      afterThree === 0 && (await countAnswers(page)) === 1,
    );
    await page.waitForFunction(() => window.A!.events.some((e) => e.type === "scene_stopped"));
  }
}

/** Quick taps must not skip the first hint, which nobody could read. */
async function checkTapsOnHintButton(page: Page): Promise<void> {
  const openHint = () => read(page, "MathProblemScene", "s.openHint");
  const taps = { H: () => page.keyboard.press("h", TAP), mouse: () => clickText(page, "? HINT") };
  for (const [name, tap] of Object.entries(taps)) {
    await page.evaluate(() => window.A!.clearEvents());
    await openProblem(page, HELD[0], ["One.", "Two.", "Three."]);
    await waitForTaps(page);
    for (let i = 0; i < 3; i++) {
      await tap();
      await page.waitForTimeout(150);
    }
    const afterThree = await openHint();
    await waitForTaps(page);
    await tap();
    await page.waitForTimeout(100);
    check(
      `${name} three times on HINT opens the first hint, a new tap the second`,
      afterThree === 0 && (await openHint()) === 1,
    );
    await page.keyboard.press("Enter", TAP);
    await page.keyboard.press("h", TAP);
    await page.waitForTimeout(100);
    check("ENTER closes a hint at once, and H opens the next one", (await openHint()) === 2);
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press("Enter", TAP); // Closes the hint, then answers.
      await waitForTaps(page);
    }
    await page.waitForFunction(() => window.A!.events.some((e) => e.type === "scene_stopped"));
  }
}

async function checkPauseMenu(page: Page): Promise<void> {
  const press = (label: string) => async () => {
    await read(
      page,
      "PauseMenuScene",
      `s.selected = s.entries.findIndex((e) => e.label === "${label}")`,
    );
    await page.keyboard.press("Enter", TAP);
  };
  const saves = () =>
    page.evaluate(() => window.A!.events.filter((e) => e.type === "game_saved").length);
  await page.evaluate(() => window.A!.clearEvents());

  await pressUnseen(page, "PauseMenuScene", "s.column?.active", () =>
    page.keyboard.press("Escape", TAP),
  );
  check("the pause menu opens nothing", await read(page, "PauseMenuScene", "s.scene.isActive()"));

  await pressUnseen(page, "SaveSlotsScene", "s.onKey", press("SAVE"));
  check("the list of saves saves nothing", (await saves()) === 0);
  await page.keyboard.press("Enter", TAP);
  await page.waitForFunction(() => window.A!.events.some((e) => e.type === "game_saved"));
  await page.waitForTimeout(500);
  await page.keyboard.press("Enter", TAP);
  await page.waitForTimeout(500);
  await press("SAVE")();
  await page.waitForTimeout(700);
  await pressUnseen(page, "SaveSlotsScene", 's.view === "question" && s.onKey', () =>
    page.keyboard.press("Enter", TAP),
  );
  check("OVERWRITE waits", (await saves()) === 1);
  await page.keyboard.press("ArrowUp", TAP);
  await pressUnseen(page, "SaveSlotsScene", 's.view === "list"', () =>
    page.keyboard.press("Enter", TAP),
  );
  check("nothing is saved in the slot after DELETE", (await saves()) === 1);
  await page.keyboard.press("Escape", TAP);
  await page.waitForTimeout(400);

  await press("BAG")();
  await page.waitForTimeout(600);
  await pressUnseen(page, "BagScene", 's.view.mode === "confirm"', () =>
    page.keyboard.press("Enter", TAP),
  );
  check("USE waits", (await read(page, "BagScene", "s.view.mode")) === "confirm");
  await pressUnseen(page, "BagScene", 's.view.mode === "target"', () =>
    page.keyboard.press("Enter", TAP),
  );
  check("nobody gets the potion yet", (await read(page, "BagScene", "s.view.mode")) === "target");
}

async function checkBattle(page: Page): Promise<void> {
  const mode = () => read(page, "CombatScene", "s.menuMode");
  await pressUnseen(page, "CombatScene", 's.menuMode === "main"', () =>
    page.evaluate(() => window.A!.spawnBattle("budaye", "rockitten", 5, 5, "grass")),
  );
  check("the menu of a battle waits", (await mode()) === "main");
  await pressUnseen(page, "CombatScene", 's.menuMode === "techniques"', () =>
    page.keyboard.press("Enter", TAP),
  );
  check("FIGHT does not attack yet", (await mode()) === "techniques");
}

/** The screen of `rename_player`, without the way to the Scoop. */
async function checkName(page: Page): Promise<void> {
  const name = await page.evaluate(async () => {
    const file = "/src/game/event/ui/nameEntry.ts";
    const { NameEntry } = await import(/* @vite-ignore */ file);
    const entry = new NameEntry(window.A!.getActiveScene(), "");
    await new Promise((done) => setTimeout(done, 200));
    for (const key of "Anna") {
      for (const type of ["keydown", "keyup"]) {
        const end = performance.now() + 1;
        while (performance.now() < end);
        const keyCode = key.toUpperCase().charCodeAt(0);
        window.dispatchEvent(new KeyboardEvent(type, { key, keyCode }));
      }
    }
    const typed = entry.name;
    entry.destroy();
    return typed;
  });
  check(`a name typed in one frame: ${name}`, name === "Anna");
}

async function main() {
  const browser = await launchBrowser();
  try {
    const { page, assertNoErrors } = await openGame(browser);
    await page.waitForTimeout(300);
    await checkQuestions(page);
    await setupGame(page, { items: [{ slug: "potion", count: 2 }] });
    await page.waitForTimeout(700);
    await checkName(page);
    await checkArrowFromWalking(page);
    await checkQuickDownEnter(page);
    await checkHeldKey(page, false);
    await checkHeldKey(page, true);
    await checkTapsOnHint(page);
    await checkTapsOnHintButton(page);
    await page.evaluate(() => window.A!.setMonsterHp(0, 1));
    await page.waitForTimeout(300);
    await checkPauseMenu(page);

    const battle = await openGame(browser);
    await setupGame(battle.page);
    await battle.page.waitForTimeout(700);
    await checkBattle(battle.page);
    assertNoErrors();
    battle.assertNoErrors();
  } finally {
    await browser.close();
  }
  if (failures > 0) throw new Error(`${failures} checks failed`);
  console.log("All menus count each key once.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
