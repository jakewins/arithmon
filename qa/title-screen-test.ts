import { launchGame, setupGame, getState, screenshot, getEvents, reloadGame } from "./harness";
import type { Page } from "@playwright/test";

/** Press a key via document dispatch (Phaser listens on document). */
async function pressKey(page: Page, keyCode: number) {
  await page.evaluate((kc) => {
    document.dispatchEvent(new KeyboardEvent("keydown", { keyCode: kc, bubbles: true }));
  }, keyCode);
  await page.waitForTimeout(80);
  await page.evaluate((kc) => {
    document.dispatchEvent(new KeyboardEvent("keyup", { keyCode: kc, bubbles: true }));
  }, keyCode);
  await page.waitForTimeout(80);
}

const KEY_UP = 38;
const KEY_DOWN = 40;
const KEY_ENTER = 13;
const KEY_ESC = 27;

async function waitForSlots(page: Page, view: "list" | "question" | "message") {
  await page.waitForFunction((wanted) => {
    const slots = window.A?.getState().saveSlots as { view: string; ready: boolean } | undefined;
    return slots?.view === wanted && slots.ready;
  }, view);
}

async function isMenuOpen(page: Page): Promise<boolean> {
  const events = await getEvents(page);
  return events.some(({ type }) => type === "pause_menu_opened");
}

/** Open the pause menu and put the cursor on a line. */
async function goToMenuLine(page: Page, line: string) {
  // The menu does not open while the map starts, so try until it does.
  for (let i = 0; i < 30 && !(await isMenuOpen(page)); i++) {
    await pressKey(page, KEY_ESC);
    await page.waitForTimeout(200);
  }
  const opened = (await getEvents(page)).find(({ type }) => type === "pause_menu_opened")!;
  const downs = (opened.data.options as string[]).indexOf(line);
  for (let i = 0; i < downs; i++) await pressKey(page, KEY_DOWN);
}

/** Save as a player does. */
async function saveInSlot1(page: Page) {
  await goToMenuLine(page, "SAVE");
  await pressKey(page, KEY_ENTER);
  await waitForSlots(page, "list");
  await pressKey(page, KEY_ENTER);
  await waitForSlots(page, "message");
}

/** EXIT loses what is not saved, so a mashed key must not do it. */
async function exitToTitle(page: Page) {
  const scene = async () => (await getState(page)).scene;
  await goToMenuLine(page, "EXIT");
  for (let i = 0; i < 9; i++) await pressKey(page, KEY_ENTER);
  await expect((await scene()) === "OverworldScene", "mashed keys must not leave the game");
  await page.waitForTimeout(400);
  // The last press opened the question or answered it with NO.
  const isOpen = () =>
    page.evaluate(() => {
      const { scene } = window.A!.getActiveScene()!;
      return (scene.get("PauseMenuScene") as unknown as { isAsking: boolean }).isAsking;
    });
  if (!(await isOpen())) await pressKey(page, KEY_ENTER);
  await page.waitForTimeout(400);
  await screenshot(page, "title-screen-exit-question");
  await pressKey(page, KEY_DOWN);
  await pressKey(page, KEY_ENTER);
  await page.waitForTimeout(400);
  await expect((await scene()) === "TitleScene", `expected the title, got ${await scene()}`);
}

/** Phaser gives a scene all keys of a frame again for each new one. Each must still count once. */
async function keepWithKeysInOneFrame(page: Page) {
  await pressKey(page, KEY_ENTER); // Closes "Saved!". The menu is still on Save.
  await page.waitForTimeout(200);
  await pressKey(page, KEY_ENTER);
  await waitForSlots(page, "list");
  await pressKey(page, KEY_ENTER);
  await waitForSlots(page, "question");
  await page.evaluate(
    (keyCodes) => {
      for (const keyCode of keyCodes) {
        document.dispatchEvent(new KeyboardEvent("keydown", { keyCode, bubbles: true }));
        document.dispatchEvent(new KeyboardEvent("keyup", { keyCode, bubbles: true }));
      }
    },
    [KEY_DOWN, KEY_ENTER],
  );
  await waitForSlots(page, "list");
  const slots = await page.evaluate(() => window.A!.getState().saveSlots as { slots: string[] });
  await expect(slots.slots[0] === "used", `KEEP must keep the save, got ${slots.slots[0]}`);
}

interface TitleState {
  scene: string;
  title?: { selected: number; selectedOption: string | null; options: string[] };
  cutscene?: { callerScene: string; blocking: boolean };
  player?: { tileX: number; tileY: number; facing: string };
  session?: {
    template: string;
    gender: string | null;
    variables: Record<string, string>;
    monsters: { slug: string }[];
  };
}

async function expect(cond: boolean, msg: string) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function main() {
  // --- Pass 1: No save. Title shows New Game and Options. Pressing it boots the
  //     game straight into spyder_bedroom (no character-creation prompts).
  const session1 = await launchGame();
  const page = session1.page;

  // Clear any leftover save from previous runs so this pass is deterministic.
  await page.evaluate(() => localStorage.removeItem("arithmon_save"));
  // Restart the page so TitleScene rebuilds its menu without the leftover save.
  await reloadGame(page);

  let state = (await getState(page)) as unknown as TitleState;
  await expect(state.scene === "TitleScene", `expected TitleScene, got ${state.scene}`);
  await expect(
    state.title?.options.join() === "new_game,options",
    `expected [new_game, options], got ${JSON.stringify(state.title?.options)}`,
  );
  await screenshot(page, "title-screen-no-save");

  // Press Enter on "New Game" — STORY-0199: hands off to start_tuxemon.yaml
  // running in CutsceneScene (gender/race chooser). The full
  // walkthrough is covered by character-creation-test.ts; here we just verify
  // the title screen routes into the cutscene rather than the overworld.
  await pressKey(page, KEY_ENTER);

  await page.waitForFunction(() => window.A?.getState().scene === "CutsceneScene", null, {
    timeout: 10_000,
  });
  state = (await getState(page)) as unknown as TitleState;
  await expect(
    state.scene === "CutsceneScene",
    `expected CutsceneScene after New Game, got ${state.scene}`,
  );
  await expect(
    state.session?.variables.gender_choice === undefined,
    `expected gender_choice unset before any choice, got ${state.session?.variables.gender_choice}`,
  );
  await page.waitForTimeout(400);
  await screenshot(page, "title-screen-new-game-cutscene");
  await session1.close();

  // --- Pass 2: With a save in place. Title shows Load first, and choosing
  //     its slot resumes from the saved map.
  const session2 = await launchGame();
  await setupGame(session2.page, { map: "spyder_paper_town", tileX: 14, tileY: 9 });
  await saveInSlot1(session2.page);
  await keepWithKeysInOneFrame(session2.page);
  // Reload so we boot from a "save exists" state. TitleScene should now show Load.
  await reloadGame(session2.page);

  state = (await getState(session2.page)) as unknown as TitleState;
  await expect(
    state.scene === "TitleScene",
    `expected TitleScene on second boot, got ${state.scene}`,
  );
  await expect(
    state.title?.options.includes("load_game") === true,
    `expected load_game in options, got ${JSON.stringify(state.title?.options)}`,
  );
  await expect(
    state.title?.selectedOption === "load_game",
    `expected load_game selected by default, got ${state.title?.selectedOption}`,
  );
  await screenshot(session2.page, "title-screen-with-save");

  // Press Down then Up to verify keyboard navigation moves the cursor.
  await pressKey(session2.page, KEY_DOWN);
  state = (await getState(session2.page)) as unknown as TitleState;
  await expect(
    state.title?.selectedOption === "new_game",
    `expected new_game after Down, got ${state.title?.selectedOption}`,
  );
  await pressKey(session2.page, KEY_UP);
  state = (await getState(session2.page)) as unknown as TitleState;
  await expect(
    state.title?.selectedOption === "load_game",
    `expected load_game after Up, got ${state.title?.selectedOption}`,
  );

  // Press Enter for Load, and again for slot 1.
  await pressKey(session2.page, KEY_ENTER);
  await waitForSlots(session2.page, "list");
  await screenshot(session2.page, "title-screen-load-slots");
  await pressKey(session2.page, KEY_ENTER);
  await session2.page.waitForFunction(() => window.A?.getState().scene === "OverworldScene", null, {
    timeout: 10_000,
  });
  state = (await getState(session2.page)) as unknown as TitleState;
  await expect(
    state.scene === "OverworldScene",
    `expected OverworldScene after Load, got ${state.scene}`,
  );
  // Verify we resumed at the saved map+tile.
  const fullState = (await getState(session2.page)) as unknown as {
    player?: { tileX: number; tileY: number };
  };
  await expect(
    fullState.player?.tileX === 14 && fullState.player?.tileY === 9,
    `expected resume at (14,9), got (${fullState.player?.tileX},${fullState.player?.tileY})`,
  );
  await screenshot(session2.page, "title-screen-load-game-confirmed");

  await exitToTitle(session2.page);

  await session2.close();
  console.log("title-screen-test: OK");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
