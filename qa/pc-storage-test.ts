/**
 * The seventh monster (STORY-0248), with real keys: catch it, find it in the PC in the bedroom,
 * put another away, pick it up, save, reload the page and load.
 */
import type { Page } from "@playwright/test";
import { getEvents, getState, launchGame, reloadGame, setupGame, teleport } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PARTY = ["rockitten", "budaye", "lambert", "nut", "agnite", "tweesher"];

const session = async (page: Page) => ((await getState(page)) as any).session;
const slugs = (monsters: { slug: string }[]) => monsters.map((m) => m.slug).join(" ");

function assertEqual(what: string, actual: unknown, expected: unknown): void {
  const [a, b] = [actual, expected].map((value) => JSON.stringify(value));
  if (a !== b) throw new Error(`${what}: got ${a}, not ${b}`);
  console.log(`ok: ${what}`);
}

async function press(page: Page, ...keys: string[]): Promise<void> {
  for (const key of keys) {
    await page.keyboard.press(key, { delay: 40 });
    await page.waitForTimeout(600);
  }
}

const waitForScene = (page: Page, key: string) =>
  page.waitForFunction((k) => window.A!.getState().scene === k, key);

/** Throw balls at a wild monster until one holds. */
async function catchSeventh(page: Page): Promise<string> {
  await page.evaluate(() => window.A!.startCombat());
  await waitForScene(page, "CombatScene");
  await page.evaluate(() => window.A!.setEnemyHp(1));
  const { slug } = ((await getState(page)) as any).combat.enemyMonster;
  let lastText = "";
  while ((await getState(page)).scene !== "OverworldScene") {
    lastText = await page.evaluate(
      (before) => (window.A as any).getActiveScene().messageText?.text || before,
      lastText,
    );
    const { scene, combat } = (await getState(page)) as any;
    if (scene === "CombatScene" && combat?.menuMode === "main") {
      await press(page, "ArrowDown", "Space"); // ITEM. The bag opens on the balls.
      await press(page, "Space");
    } else {
      await press(page, "Space");
    }
  }
  assertEqual("the text of the catch", /put in the kennel!$/.test(lastText), true);
  return slug;
}

async function openPc(page: Page): Promise<void> {
  await teleport(page, "spyder_bedroom", 3, 2);
  await page.waitForFunction(() => (window.A!.getState() as any).mapKey === "spyder_bedroom");
  await page.waitForTimeout(600);
  await press(page, "ArrowUp", "Space");
  await waitForScene(page, "StorageScene");
}

/** INFO and TECH on the name below the cursor, and back to its picture. */
async function openPages(page: Page, slug: string): Promise<void> {
  const box = JSON.stringify((await session(page)).kennels);
  const index = JSON.parse(box)[0].monsters.findIndex((m: any) => m.slug === slug);
  await press(page, "ArrowDown", "Space", "Space");
  assertEqual("INFO shows this monster", ((await getState(page)) as any).partyMonster, { index });
  await press(page, "Escape", "Space", "ArrowDown", "Space");
  const { techniques } = (await getState(page)) as any;
  assertEqual("TECH shows this monster", techniques, { index, selected: 0 });
  await press(page, "Escape", "ArrowUp");
  await waitForScene(page, "StorageScene");
  assertEqual("the pages change nothing", JSON.stringify((await session(page)).kennels), box);
}

async function main(): Promise<void> {
  const { page, close } = await launchGame();
  await setupGame(page, {
    map: "spyder_route1",
    monsters: PARTY.map((slug) => ({ slug, level: 20 })),
    items: [{ slug: "tuxeball", count: 90 }],
  });
  await page.evaluate(() => window.A!.setSuppressEncounters(true));
  const caught = await catchSeventh(page);
  assertEqual("the party stays", slugs((await session(page)).monsters), PARTY.join(" "));
  assertEqual("the seventh is stored", slugs((await session(page)).kennels[0].monsters), caught);

  await openPc(page);
  await press(page, "ArrowDown", "Space", "Space", "Space"); // DROP OFF, SHELTER, the first one
  await waitForScene(page, "OverworldScene");
  await openPc(page);
  await press(page, "Space", "Space"); // PICK UP, SHELTER
  if (caught > PARTY[0]) await press(page, "ArrowRight"); // The page is in order of slug.
  await openPages(page, caught);
  await press(page, "Space", "Space", "Space"); // PICK, and close the text
  await waitForScene(page, "OverworldScene");
  const party = [...PARTY.slice(1), caught].join(" ");
  assertEqual("the caught one is last in the party", slugs((await session(page)).monsters), party);

  await press(page, "Escape");
  const [menu] = (await getEvents(page)).filter(({ type }) => type === "pause_menu_opened");
  const save = (menu.data.options as string[]).indexOf("SAVE");
  for (let i = 0; i < save; i++) await press(page, "ArrowDown");
  await press(page, "Space", "Space");
  await page.waitForFunction(() => localStorage.getItem("arithmon_save") !== null);

  await reloadGame(page);
  await page.waitForTimeout(800);
  await press(page, "Space", "Space"); // Load, slot 1
  await waitForScene(page, "OverworldScene");
  assertEqual("the party after a load", slugs((await session(page)).monsters), party);
  assertEqual("the box after a load", slugs((await session(page)).kennels[0].monsters), PARTY[0]);
  await close();
  console.log("pc-storage-test: OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
