/**
 * A beaten party arrives in a clinic with no health, as upstream. The nurse must always heal it, for free,
 * also with an old bill in the save. The keys are real. In each clinic: arrive, leave, be brought back, say
 * NO to the nurse, say YES, leave for good.
 *
 *   npx tsx qa/clinic-whiteout-test.ts
 */
import type { Page } from "@playwright/test";
import { getState, launchBrowser, openGame, setupGame } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

const OLD_BILL = 400;
const CLINICS = ["healing", "timber", "flower", "leather", "candy"];

async function look(page: Page) {
  const { mapKey, player, session, blocking } = (await getState(page)) as any;
  const { monsters, money, bills } = session;
  return {
    mapKey,
    tile: `${player?.tileX},${player?.tileY}`,
    blocking,
    money,
    bill: bills?.bill_cathedral,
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

/** One talk with the nurse, until the player can walk. */
async function askNurse(page: Page, answer: "yes" | "no"): Promise<void> {
  const seen = await page.evaluate(() => window.A!.events.length);
  await page.waitForTimeout(300);
  await page.keyboard.press("Space", { delay: 60 });
  await page.waitForTimeout(200);
  const isAsked = () =>
    page.evaluate(
      (n) => window.A!.events.slice(n).some((e) => e.type === "choice_presented"),
      seen,
    );
  const deadline = Date.now() + 20_000;
  let isAnswered = false;
  while (!isAnswered || (await look(page)).blocking) {
    if (Date.now() > deadline) throw new Error(`the talk does not end after ${answer}`);
    if (!isAnswered && (await isAsked())) {
      if (answer === "no") await page.keyboard.press("ArrowDown", { delay: 60 });
      isAnswered = true;
    }
    await page.keyboard.press("Space", { delay: 60 });
    await page.waitForTimeout(150);
  }
}

async function testClinic(page: Page, clinic: string): Promise<void> {
  const mapKey = `spyder_${clinic}_center`;
  await setupGame(page, { map: "spyder_route1", tileX: 13, tileY: 13 });
  await page.evaluate(
    ({ place, bill }) => {
      const { session } = (window.A as any).getActiveScene().buildDebugContext();
      session.faintTeleport = place;
      session.player.money = 0;
      session.bills.bill_cathedral = bill;
      for (const monster of session.player.monsters) monster.currentHp = 0;
    },
    { place: { mapKey, tileX: 6, tileY: 7 }, bill: OLD_BILL },
  );

  const isInside = (now: Look) => now.mapKey === mapKey && !now.blocking;
  const arrived = await until(page, "did not arrive", isInside);
  if (!arrived.isFainted || arrived.tile !== "6,7") throw new Error(JSON.stringify(arrived));

  await hold(page, "ArrowDown", "could not leave", (now) => now.mapKey !== mapKey);
  await until(page, "was not brought back", (now) => isInside(now) && now.tile === "6,7");

  await tapToColumn(page, 5);
  await hold(page, "ArrowUp", "could not go to the nurse", (now) => now.tile === "5,6");
  await askNurse(page, "no");
  const refused = await look(page);
  if (!refused.isFainted) throw new Error(JSON.stringify(refused));
  await askNurse(page, "yes");
  const healed = await look(page);
  if (!healed.isHealthy || healed.bill !== OLD_BILL) throw new Error(JSON.stringify(healed));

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
