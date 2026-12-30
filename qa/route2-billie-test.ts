/**
 * Route 2 scripted Billie cutscene smoke test (STORY-0221).
 *
 * Verbatim port of `<object id="156" name="Billie encounter">` in
 * `upstream/mods/tuxemon/maps/spyder_route2.tmx`. The trigger is a 1x2 column
 * one tile east of the cotton_town landing tiles ((1,8) & (1,9)) — the first
 * step the player takes into route2 from cotton_town.
 *
 * Coverage:
 *   1. First-walk-in trigger: walking east from cotton_town teleport lands
 *      the player on (0,8) → step east onto (1,8) drives the full cutscene
 *      (Billie spawns at (3,15), pathfinds to (1,10), pre-battle dialog,
 *      trainer battle with [billie_choice L6, eyenemy L6, cardiling L3],
 *      post-battle dialog, Billie walks back to (3,15) + despawn,
 *      `route2billie:yes` set).
 *   2. Re-entry does NOT re-trigger after `route2billie:yes`.
 *   3. Mid-cutscene control lock blocks player movement input.
 *   4. Battle loss path leaves `route2billie` unset and whiteouts the player.
 *
 * Notes:
 *   - The trigger column (1,8)–(1,9) overlaps wild encounter rect `random
 *     battle28` at (1,8). To keep the cutscene deterministic, the tests
 *     teleport the player onto the trigger (no `char_moved`), which keeps
 *     the wild encounter from firing alongside the cutscene.
 *   - `billie_choice` is populated by `setupGame()` to the player's chosen
 *     starter — verbatim port of upstream's `spyder_paper_scoop.yaml`
 *     "Billie <slug>" events (each sets `billie_choice:<same slug>` from
 *     `myintrochoice`). The assertion just checks Billie's lead monster
 *     resolved to a real monster slug (not the literal "billie_choice").
 */
import {
  launchGame,
  setupGame,
  waitForIdle,
  getState,
  getEvents,
  interact,
  screenshot,
  teleport,
  setVariable,
} from "./harness";
import { money, playBattle } from "./battle";
import type { Page } from "@playwright/test";

interface NpcSnap {
  slug: string;
  tileX: number;
  tileY: number;
  facing?: string;
}
interface PlayerState {
  mapKey?: string;
  scene?: string;
  controls?: { locked?: boolean };
  player?: { tileX: number; tileY: number; facing: string };
  npcs?: NpcSnap[];
  session?: {
    variables?: Record<string, string>;
    monsters?: { currentHp: number; maxHp: number }[];
  };
}

/** Not where an old save without a place wakes, so that this checks the stored one. */
const WHITEOUT_PLACE = { mapKey: "spyder_healing_center", tileX: 6, tileY: 7 };

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

/** As the nurse does, which setupGame skips. */
async function setWhiteoutPlace(page: Page): Promise<void> {
  await page.evaluate(async (place) => {
    const { session } = await import("/src/game/session.ts" as string);
    session.faintTeleport = place;
  }, WHITEOUT_PLACE);
}

/** Press interact while a dialog is open until it closes or `maxPresses` exhausted. */
async function flushDialog(page: Page, maxPresses = 12): Promise<string | undefined> {
  let lastText: string | undefined;
  for (let i = 0; i < maxPresses; i++) {
    const events = await getEvents(page);
    const lastOpen = events.map((e) => e.type).lastIndexOf("dialog_opened");
    const lastClose = events.map((e) => e.type).lastIndexOf("dialog_closed");
    if (lastOpen > lastClose) {
      lastText = (events[lastOpen].data as { text?: string }).text;
      await interact(page);
      await page.waitForTimeout(120);
    } else {
      // No open dialog right now — give the engine a tick to surface the next.
      await page.waitForTimeout(120);
      const ev2 = await getEvents(page);
      const o2 = ev2.map((e) => e.type).lastIndexOf("dialog_opened");
      const c2 = ev2.map((e) => e.type).lastIndexOf("dialog_closed");
      if (o2 <= c2) return lastText;
    }
  }
  return lastText;
}

/** Wait for the trainer_battle_started event for the given NPC. */
async function waitForTrainerBattle(page: Page, npc: string, timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const events = await getEvents(page);
    if (
      events.some(
        (e) => e.type === "trainer_battle_started" && (e.data as { npc?: string }).npc === npc,
      )
    ) {
      return;
    }
    // Advance any pre-battle dialog while we wait.
    const lastOpen = events.map((e) => e.type).lastIndexOf("dialog_opened");
    const lastClose = events.map((e) => e.type).lastIndexOf("dialog_closed");
    if (lastOpen > lastClose) {
      await interact(page);
    }
    await page.waitForTimeout(120);
  }
  throw new Error(`trainer_battle_started for ${npc} never fired within ${timeoutMs}ms`);
}

/** Wait until the named NPC is absent from the live npc snapshot. */
async function waitForNpcGone(page: Page, slug: string, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const s = (await getState(page)) as PlayerState;
    if (!s.npcs?.some((n) => n.slug === slug)) return;
    await page.waitForTimeout(120);
  }
  throw new Error(`NPC "${slug}" still present after ${timeoutMs}ms`);
}

/** Wait until the named NPC appears on the live npc snapshot. */
async function waitForNpcSpawn(page: Page, slug: string, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const s = (await getState(page)) as PlayerState;
    if (s.npcs?.some((n) => n.slug === slug)) return;
    await page.waitForTimeout(120);
  }
  throw new Error(`NPC "${slug}" never spawned within ${timeoutMs}ms`);
}

/** Wait for a dialog_opened event whose text matches `needle`. */
async function waitForDialogContaining(
  page: Page,
  needle: string,
  timeoutMs = 15_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const events = await getEvents(page);
    const opened = events.find(
      (e) =>
        e.type === "dialog_opened" &&
        typeof (e.data as { text?: string }).text === "string" &&
        (e.data as { text: string }).text.includes(needle),
    );
    if (opened) return;
    await page.waitForTimeout(150);
  }
  throw new Error(`Dialog containing "${needle}" never opened within ${timeoutMs}ms`);
}

/**
 * Pin `random_encounter` off. (1,8) overlaps the Billie trigger column AND
 * the `random battle28` grass rect; without this every test run is at the
 * mercy of an 11% wild-encounter roll.
 */
async function disableWildEncounters(page: Page): Promise<void> {
  await page.evaluate(() => window.A!.setSuppressEncounters(true));
}

/** Drive the cutscene up to the trainer battle starting. */
async function driveCutsceneToBattleStart(page: Page): Promise<void> {
  // create_npc runs early in the action list, then pathfind. Even if the
  // pathfind to (1,10) fails (route2's directional tiles are restrictive
  // enough that NPCs sometimes can't traverse the grass corridor), the
  // sequence still progresses to the pre-battle dialog.
  await waitForNpcSpawn(page, "spyder_billie");
  await waitForDialogContaining(page, "cheapskate");
  // The dialog gates `start_battle`; press through and wait for combat.
  await waitForTrainerBattle(page, "spyder_billie");
}

async function testFirstWalkInTriggerAndWin(): Promise<void> {
  console.log("[route2 billie cutscene win] launching...");
  const { page, close } = await launchGame();
  try {
    // Seed via setupGame defaults, then teleport onto the trigger. Using a
    // direct teleport (no `char_moved`) keeps `random battle28` from rolling
    // alongside the cutscene — both events sit on (1,8) but only the wild
    // encounter requires player motion.
    await setupGame(page, {
      map: "spyder_route2",
      tileX: 0,
      tileY: 8,
      monsters: [{ slug: "rockitten", level: 16 }],
      money: 500,
    });
    await disableWildEncounters(page);
    await waitForIdle(page);

    // Sanity-check setupGame populated billie_choice.
    const before = (await getState(page)) as PlayerState;
    const billieChoice = before.session?.variables?.billie_choice;
    assert(!!billieChoice, "setupGame should populate billie_choice from the starter pick");

    // Step onto the trigger.
    await teleport(page, "spyder_route2", 1, 8);
    await driveCutsceneToBattleStart(page);

    const trainerEv = (await getEvents(page)).find(
      (e) =>
        e.type === "trainer_battle_started" && (e.data as { npc?: string }).npc === "spyder_billie",
    );
    const party = (trainerEv?.data as { enemyParty?: { slug: string; level: number }[] })
      ?.enemyParty;
    assert(party !== undefined, "expected enemyParty on trainer_battle_started");
    assert(
      party!.length === 3,
      `expected Billie's party of 3 monsters, got ${party!.length}: ${JSON.stringify(party)}`,
    );
    // First slot is `billie_choice,6`. The literal slug should have resolved
    // via session.variables → a real monster (matching `billie_choice` from
    // setupGame, e.g. "budaye").
    assert(
      party![0].slug !== "billie_choice" && party![0].level === 6,
      `expected billie_choice to resolve to a real slug at L6, got ${JSON.stringify(party![0])}`,
    );
    assert(
      party![0].slug === billieChoice,
      `expected Billie's lead == billie_choice variable (${billieChoice}), got ${party![0].slug}`,
    );
    assert(
      party![1].slug === "eyenemy" && party![1].level === 6,
      `expected slot 2 = eyenemy L6, got ${JSON.stringify(party![1])}`,
    );
    assert(
      party![2].slug === "cardiling" && party![2].level === 3,
      `expected slot 3 = cardiling L3, got ${JSON.stringify(party![2])}`,
    );

    await screenshot(page, "route2-billie-prebattle");

    const moneyBefore = await money(page);
    const { texts, recharges } = await playBattle(page);
    assert(recharges > 0, "expected the Dark Power to run out against three monsters");
    // Levels 6, 6 and 3, times 10.
    const end = texts[texts.length - 1];
    assert(
      end.endsWith("has won and received $ 150!\nBillie has been defeated!"),
      `unexpected last text: ${end}`,
    );
    const paid = (await money(page)) - moneyBefore;
    assert(paid === 150, `expected a prize of 150, got ${paid}`);

    // Post-battle dialog (spyder_route2_billie2), then Billie walks back to
    // (3,15) and despawns; `route2billie:yes` is set last.
    await flushDialog(page);
    await waitForNpcGone(page, "spyder_billie");

    const s = (await getState(page)) as PlayerState;
    assert(
      s.session?.variables?.route2billie === "yes",
      `expected route2billie=yes, got ${s.session?.variables?.route2billie}`,
    );

    await screenshot(page, "route2-billie-postbattle");
    console.log("[route2 billie cutscene win] OK");
  } finally {
    await close();
  }
}

async function testReEntryDoesNotReFire(): Promise<void> {
  console.log("[route2 billie no re-trigger] launching...");
  const { page, close } = await launchGame();
  try {
    // Pre-seed route2billie:yes so the gate is locked off from the start.
    await setupGame(page, { map: "spyder_route2", tileX: 2, tileY: 8 });
    await disableWildEncounters(page);
    await setVariable(page, "route2billie", "yes");
    await waitForIdle(page);

    // Walk onto the trigger column repeatedly; no Billie should spawn and no
    // trainer battle should start.
    for (const ty of [8, 9]) {
      await teleport(page, "spyder_route2", 1, ty);
      await page.waitForTimeout(300);
      const s = (await getState(page)) as PlayerState;
      assert(
        !s.npcs?.some((n) => n.slug === "spyder_billie"),
        `expected no Billie spawn on re-entry at (1,${ty}), got npcs=${JSON.stringify(s.npcs)}`,
      );
    }

    const events = await getEvents(page);
    const battles = events.filter(
      (e) =>
        e.type === "trainer_battle_started" && (e.data as { npc?: string }).npc === "spyder_billie",
    );
    assert(
      battles.length === 0,
      `expected no Billie trainer battles on re-entry, got ${battles.length}`,
    );
    console.log("[route2 billie no re-trigger] OK");
  } finally {
    await close();
  }
}

async function testMidCutsceneControlLock(): Promise<void> {
  console.log("[route2 billie control lock] launching...");
  const { page, close } = await launchGame();
  try {
    await setupGame(page, { map: "spyder_route2", tileX: 0, tileY: 8 });
    await disableWildEncounters(page);
    await waitForIdle(page);

    await teleport(page, "spyder_route2", 1, 8);

    // Wait until lock_controls has fired (Billie is spawned + pre-battle
    // dialog open). The lock is set as the second action in the cutscene.
    await waitForNpcSpawn(page, "spyder_billie");
    await waitForDialogContaining(page, "cheapskate");

    const before = (await getState(page)) as PlayerState;
    const startTile = { x: before.player!.tileX, y: before.player!.tileY };

    // Try to walk; controls should be locked.
    await page.evaluate(() => window.A!.walkStep("right").catch(() => undefined));
    await page.waitForTimeout(250);
    const after = (await getState(page)) as PlayerState;
    assert(
      after.player!.tileX === startTile.x && after.player!.tileY === startTile.y,
      `expected player frozen by lock_controls, but moved ${startTile.x},${startTile.y} → ${after.player!.tileX},${after.player!.tileY}`,
    );

    console.log("[route2 billie control lock] OK");
  } finally {
    await close();
  }
}

async function testBattleLossKeepsGateOpen(): Promise<void> {
  console.log("[route2 billie loss whiteout] launching...");
  const { page, close } = await launchGame();
  try {
    await setupGame(page, {
      map: "spyder_route2",
      tileX: 0,
      tileY: 8,
      monsters: [{ slug: "budaye", level: 2 }],
    });
    await disableWildEncounters(page);
    await setWhiteoutPlace(page);
    await waitForIdle(page);

    await teleport(page, "spyder_route2", 1, 8);
    await driveCutsceneToBattleStart(page);

    const { texts } = await playBattle(page);
    const end = texts[texts.length - 1];
    assert(end.startsWith("Billie has won!\n"), `unexpected last text: ${end}`);

    // Wait for combat scene to fully shut down before snapshotting.
    await page.waitForFunction(
      () => (window.A!.getState() as { scene?: string }).scene !== "CombatScene",
      null,
      { timeout: 15_000 },
    );
    await page.waitForTimeout(1500);

    // The whiteout heals the party and takes the player to the last healing place. Billie's event stops.
    const s = (await getState(page)) as PlayerState;
    const { mapKey, player, session } = s;
    assert(
      mapKey === WHITEOUT_PLACE.mapKey &&
        player?.tileX === WHITEOUT_PLACE.tileX &&
        player.tileY === WHITEOUT_PLACE.tileY,
      `expected to wake at the healing center, got ${mapKey} ${JSON.stringify(player)}`,
    );
    const monsters = session?.monsters ?? [];
    assert(
      monsters.length === 1 && monsters.every((m) => m.currentHp === m.maxHp),
      `expected a healed party, got ${JSON.stringify(monsters)}`,
    );
    assert(
      session?.variables?.route2billie !== "yes",
      `expected route2billie NOT set on loss, got ${session?.variables?.route2billie}`,
    );
    await screenshot(page, "route2-billie-loss");
    console.log("[route2 billie loss whiteout] OK");
  } finally {
    await close();
  }
}

async function main(): Promise<void> {
  await testFirstWalkInTriggerAndWin();
  await testReEntryDoesNotReFire();
  await testMidCutsceneControlLock();
  await testBattleLossKeepsGateOpen();
  console.log("route2-billie-test: OK");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
