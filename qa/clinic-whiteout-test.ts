/**
 * A beaten party arrives in a clinic with no health, as upstream. The nurse must always heal it, for free.
 * The nurse stands at x=6 in our healing center and at x=5 in upstream's clinics. The keys are real. In each clinic: arrive, leave, be brought back, talk to the nurse, leave for good.
 *
 *   npx tsx qa/clinic-whiteout-test.ts
 */
import type { Page } from "@playwright/test";
import { getState, launchBrowser, openGame, setupGame } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

const CLINICS = ["healing", "timber", "flower", "leather", "candy"];

async function look(page: Page) {
  const { mapKey, player, session, blocking } = (await getState(page)) as any;
  const { monsters, money } = session;
  return {
    mapKey,
    tile: `${player?.tileX},${player?.tileY}`,
    blocking,
    money,
    isFainted: monsters.every((m: any) => m.currentHp === 0),
    isHealthy: monsters.every((m: any) => m.currentHp === m.maxHp),
  };
}
type Look = Awaited<ReturnType<typeof look>>;

async function until(page: Page, what: string, test: (now: Look) => boolean): Promise<Look> {
  const deadline = Date.now() + 15_000;
  let now = await look(page);
  while (!test(now)) {
    if (Date.now() > deadline) throw new Error(`${what}: ${JSON.stringify(now)}`);
    await page.waitForTimeout(50);
    now = await look(page);
  }
  return now;
}

/** Hold an arrow key until the player is somewhere. */
async function hold(page: Page, key: string, what: string, test: (now: Look) => boolean) {
  await page.keyboard.down(key);
  try {
    return await until(page, what, test);
  } finally {
    await page.keyboard.up(key);
  }
}

/** Short taps to a column: on a busy machine a held key is let go too late, and the player walks past. */
async function tapToColumn(page: Page, column: number): Promise<void> {
  for (let tries = 0; tries < 20; tries++) {
    await page.waitForTimeout(400);
    const x = Number((await look(page)).tile.split(",")[0]);
    if (x === column) return;
    await page.keyboard.press(x > column ? "ArrowLeft" : "ArrowRight", { delay: 60 });
  }
  throw new Error(`could not go to column ${column}: ${JSON.stringify(await look(page))}`);
}

async function testClinic(page: Page, clinic: string): Promise<void> {
  const mapKey = `spyder_${clinic}_center`;
  await setupGame(page, { map: "spyder_route1", tileX: 13, tileY: 13 });
  await page.evaluate(
    (place) => {
      const { session } = (window.A as any).getActiveScene().buildDebugContext();
      session.faintTeleport = place;
      session.player.money = 0;
      for (const monster of session.player.monsters) monster.currentHp = 0;
    },
    { mapKey, tileX: 6, tileY: 7 },
  );

  const isInside = (now: Look) => now.mapKey === mapKey && !now.blocking;
  const arrived = await until(page, "did not arrive", isInside);
  if (!arrived.isFainted || arrived.tile !== "6,7") throw new Error(JSON.stringify(arrived));

  await hold(page, "ArrowDown", "could not leave", (now) => now.mapKey !== mapKey);
  await until(page, "was not brought back", (now) => isInside(now) && now.tile === "6,7");

  const x = clinic === "healing" ? 6 : 5;
  await tapToColumn(page, x);
  await hold(page, "ArrowUp", "could not go to the nurse", (now) => now.tile === `${x},6`);
  await page.waitForTimeout(300);
  await page.keyboard.press("Space", { delay: 60 });
  const deadline = Date.now() + 20_000;
  await page.waitForTimeout(200);
  for (let now = await look(page); now.blocking || !now.isHealthy; now = await look(page)) {
    if (Date.now() > deadline) throw new Error(`not healed: ${JSON.stringify(now)}`);
    if (now.blocking) await page.keyboard.press("Space", { delay: 60 });
    await page.waitForTimeout(150);
  }

  await tapToColumn(page, 6);
  await hold(page, "ArrowDown", "could not leave healthy", (now) => now.mapKey !== mapKey);
  await page.waitForTimeout(2500);
  const outside = await look(page);
  if (outside.mapKey === mapKey || outside.blocking || !outside.isHealthy || outside.money !== 0) {
    throw new Error(JSON.stringify(outside));
  }
  console.log(`${clinic}: OK, outside in ${outside.mapKey} ${outside.tile}`);
}

async function main(): Promise<void> {
  const browser = await launchBrowser();
  try {
    const { page, assertNoErrors } = await openGame(browser);
    for (const clinic of CLINICS) await testClinic(page, clinic);
    assertNoErrors();
    console.log("clinic-whiteout-test: OK");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
