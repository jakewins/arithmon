/**
 * The City Park (STORY-0272), with real keys: the five boxes give their item once, Bobette sees the
 * player, loses and stays beaten, and the way leads to Route 2 and Leather Town.
 *
 *   npx tsx qa/citypark-test.ts
 */
import type { Page } from "@playwright/test";
import { money, playBattle } from "./battle";
import { getEvents, getState, launchGame, setupGame, teleport } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PARK = "spyder_citypark";

/** Where the player stands, the key that turns to the box, and what is in it. */
const BOXES = [
  { box: "potion1", tile: [16, 4], key: "ArrowUp", item: "potion" },
  { box: "potion2", tile: [19, 16], key: "ArrowUp", item: "potion" },
  { box: "restoration", tile: [2, 7], key: "ArrowUp", item: "restoration" },
  { box: "cd1", tile: [2, 17], key: "ArrowUp", item: "tuxeball" },
  { box: "cd2", tile: [7, 25], key: "ArrowUp", item: "tuxeball" },
] as const;

function assertEqual(what: string, actual: unknown, expected: unknown): void {
  const [a, b] = [actual, expected].map((value) => JSON.stringify(value));
  if (a !== b) throw new Error(`${what}: got ${a}, not ${b}`);
  console.log(`ok: ${what}`);
}

const state = async (page: Page) => (await getState(page)) as any;
const people = async (page: Page): Promise<any[]> => (await state(page)).npcs;
const countEvents = async (page: Page, type: string) =>
  (await getEvents(page)).filter((e) => e.type === type).length;

async function until(page: Page, what: string, test: () => Promise<boolean>): Promise<void> {
  const deadline = Date.now() + 15_000;
  while (!(await test())) {
    if (Date.now() > deadline) throw new Error(`never: ${what}`);
    await page.waitForTimeout(50);
  }
}

/** Confirm until no text is open and the player can walk. */
async function closeTexts(page: Page): Promise<void> {
  await until(page, "the texts are closed", async () => {
    if (!(await state(page)).blocking) return true;
    await page.keyboard.press("Space", { delay: 40 });
    await page.waitForTimeout(150);
    return false;
  });
}

async function put(page: Page, [x, y]: readonly [number, number]): Promise<void> {
  await teleport(page, PARK, x, y);
  await page.waitForTimeout(500);
}

async function count(page: Page, item: string): Promise<number> {
  return page.evaluate((slug) => {
    const { session } = (window.A as any).getActiveScene().buildDebugContext();
    return session.player.inventory.get(slug) ?? 0;
  }, item);
}

async function openBoxes(page: Page): Promise<void> {
  for (const { box, tile, key, item } of BOXES) {
    const before = await count(page, item);
    await put(page, tile);
    for (let presses = 0; presses < 2; presses++) {
      await page.keyboard.press(key, { delay: 40 });
      await page.keyboard.press("Space", { delay: 40 });
      await page.waitForTimeout(400);
      await closeTexts(page);
      await put(page, tile);
    }
    assertEqual(`${box} gives one ${item}`, (await count(page, item)) - before, 1);
    const isThere = (await people(page)).some(({ slug }) => slug === `${PARK}_${box}`);
    assertEqual(`${box} is gone`, isThere, false);
  }
}

async function beatBobette(page: Page): Promise<void> {
  const before = await money(page);
  // On this tile, next to her, she turned away.
  await put(page, [15, 18]);
  await page.keyboard.press("ArrowUp", { delay: 200 });
  await until(page, "she speaks", async () => (await countEvents(page, "dialog_opened")) > 0);
  const bobette = (await people(page)).find(({ slug }) => slug === `${PARK}_bobette`);
  assertEqual("she looks at the player", bobette.facing, "left");
  await until(page, "the battle", async () => {
    await page.keyboard.press("Space", { delay: 40 });
    return (await countEvents(page, "trainer_battle_started")) > 0;
  });
  await playBattle(page);
  await page.waitForTimeout(1000);
  await closeTexts(page);
  assertEqual("she pays", (await money(page)) - before, 100);

  await put(page, [15, 18]);
  await page.keyboard.press("ArrowUp", { delay: 200 });
  await page.waitForTimeout(1000);
  assertEqual("she stays beaten", await countEvents(page, "trainer_battle_started"), 1);
}

async function leave(page: Page, from: [number, number], key: string, map: string): Promise<void> {
  await put(page, from);
  await page.keyboard.down(key);
  await until(page, map, async () => (await state(page)).mapKey === map);
  await page.keyboard.up(key);
  await page.waitForTimeout(1000);
  console.log(`ok: ${from.join()} leads to ${map}`);
}

async function main(): Promise<void> {
  const { page, close } = await launchGame();
  await setupGame(page, {
    map: PARK,
    tileX: 10,
    tileY: 38,
    monsters: [{ slug: "rockitten", level: 40 }],
    variables: { route2billie: "yes" },
  });
  await page.evaluate(() => window.A!.setSuppressEncounters(true));
  await page.evaluate(() => window.A!.clearEvents());
  await page.waitForTimeout(500);
  assertEqual("three trainers, five boxes and five more", (await people(page)).length, 13);

  await beatBobette(page);
  await openBoxes(page);
  await leave(page, [10, 38], "ArrowDown", "spyder_route2");
  await leave(page, [1, 12], "ArrowLeft", "spyder_leather_town");
  await close();
  console.log("citypark-test: OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
