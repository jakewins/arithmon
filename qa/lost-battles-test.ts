/**
 * Lose battles with real keys. After each loss the player must wake at the place for a whiteout with a
 * healthy party, walk on, and be able to fight the same trainer again.
 *
 *   npx tsx qa/lost-battles-test.ts [fight...]
 *
 * A fight takes about 15 seconds. Run all of them in parts of three or four, side by side.
 */
import type { Browser, Page } from "@playwright/test";
import { getEvents, getState, launchBrowser, openGame, setupGame, teleport } from "./harness";
import { playBattle } from "./battle";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface Fight {
  map: string;
  /** Where the player stands, and the keys that bring the battle. */
  tile: [number, number];
  key: "Space" | "ArrowUp" | "ArrowRight";
  facing?: "up" | "down";
  npc?: string;
}

const FIGHTS: Record<string, Fight> = {
  wild: { map: "spyder_route1", tile: [20, 13], key: "ArrowRight" },
  bjorn: { map: "spyder_route1", tile: [13, 13], key: "Space", npc: "spyder_route1_bjorn" },
  billie: { map: "spyder_route2", tile: [0, 8], key: "ArrowRight", npc: "spyder_billie" },
  roddick: {
    map: "spyder_route2",
    tile: [5, 2],
    key: "Space",
    facing: "down",
    npc: "spyder_route2_roddick",
  },
  marion: { map: "spyder_route2", tile: [22, 14], key: "ArrowUp", npc: "spyder_route2_marion" },
  graf: { map: "spyder_route2", tile: [29, 9], key: "ArrowUp", npc: "spyder_route2_graf" },
  zoolander: { map: "spyder_route3", tile: [12, 10], key: "Space", npc: "spyder_route3_zoolander" },
  hiker: { map: "spyder_route4", tile: [15, 10], key: "Space", npc: "spyder_route4_hiker" },
  zhao: { map: "spyder_dojo4", tile: [6, 6], key: "Space", npc: "spyder_dojo_zhao" },
  chad: { map: "spyder_leather_gym", tile: [5, 7], key: "Space", npc: "spyder_leather_chad" },
  brad: { map: "spyder_leather_gym", tile: [9, 7], key: "Space", npc: "spyder_leather_brad" },
};
const WAKE = { mapKey: "spyder_bedroom", tileX: 3, tileY: 4 };

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function look(page: Page) {
  const { scene, mapKey, player, session, blocking } = (await getState(page)) as any;
  return {
    scene,
    mapKey,
    tile: `${player?.tileX},${player?.tileY}`,
    blocking,
    health: session.monsters.map((m: any) => `${m.currentHp}/${m.maxHp}`),
    isHealthy: session.monsters.every((m: any) => m.currentHp === m.maxHp),
    money: session.money,
    variables: session.variables,
  };
}

/** Go there and press the fight's key until its battle has started. */
async function startFight(page: Page, { map, tile, key, facing = "up", npc }: Fight) {
  const started = async () =>
    (await getEvents(page)).filter((e) =>
      npc
        ? e.data.npc === npc && e.type === "trainer_battle_started"
        : e.type === "encounter_started",
    ).length;
  const before = await started();
  // A wild battle can come before Billie on her tile.
  await page.evaluate((isWild) => {
    window.A!.setForceEncounterRoll(isWild);
    window.A!.setSuppressEncounters(!isWild);
  }, !npc);
  await teleport(page, map, ...tile);
  await page.waitForTimeout(600);
  if (key === "Space") await page.evaluate((dir) => window.A!.face(dir), facing);
  for (let i = 0; i < 100; i++) {
    if ((await started()) > before) return;
    const isText = (await look(page)).blocking;
    // In the grass, walk to and fro.
    const step = !npc && i % 4 > 1 ? "ArrowLeft" : key;
    await page.keyboard.press(isText ? "Space" : step, { delay: 120 });
    await page.waitForTimeout(80);
  }
  throw new Error(`no battle: ${JSON.stringify(await look(page))}`);
}

async function loseFight(browser: Browser, name: string): Promise<void> {
  const fight = FIGHTS[name];
  const { page, assertNoErrors } = await openGame(browser);
  await setupGame(page, {
    monsters: [
      { slug: "rockitten", level: 2 },
      { slug: "nut", level: 2 },
    ],
  });
  await page.evaluate(async (wake) => {
    const { session } = await import("/src/game/session.ts" as string);
    session.faintTeleport = wake;
    for (const index of [0, 1]) window.A!.setMonsterHp(index, 1);
  }, WAKE);

  await startFight(page, fight);
  const { texts } = await playBattle(page);
  const end = texts[texts.length - 1];
  assert(/has won!/.test(end) && !/^\S+ has won and/.test(end), `${name}: not lost: ${end}`);
  await page.waitForTimeout(1500);
  const woke = await look(page);
  console.log(
    `${name}: ${JSON.stringify(end)} -> ${woke.scene} ${woke.mapKey} ${woke.tile} ${woke.health}`,
  );
  assert(woke.isHealthy, `${name}: the party is not healed: ${woke.health}`);
  assert(
    woke.mapKey === WAKE.mapKey && woke.tile === `${WAKE.tileX},${WAKE.tileY}`,
    `${name}: woke at ${woke.mapKey} ${woke.tile}`,
  );
  assert(!woke.blocking && woke.money === 500, `${name}: ${JSON.stringify(woke)}`);

  await page.keyboard.press("ArrowRight", { delay: 300 });
  await page.waitForTimeout(400);
  const walked = await look(page);
  assert(walked.tile !== woke.tile, `${name}: the player cannot walk from ${woke.tile}`);

  await startFight(page, fight);
  const again = await look(page);
  assert(again.isHealthy, `${name}: second battle with ${again.health}`);
  console.log(`${name}: walked to ${walked.tile}, and the battle came again. OK`);
  assertNoErrors();
  await page.close();
}

async function main(): Promise<void> {
  const names = process.argv.slice(2);
  const browser = await launchBrowser();
  const failed: string[] = [];
  for (const name of names.length > 0 ? names : Object.keys(FIGHTS)) {
    await loseFight(browser, name).catch((error) => {
      console.error(String(error));
      failed.push(name);
    });
  }
  await browser.close();
  if (failed.length > 0) throw new Error(`failed: ${failed.join(", ")}`);
  console.log("lost-battles-test: OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
