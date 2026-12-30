/**
 * QA: LevelUpPopupScene (STORY-0232) — after a fight in which the player's
 * monster levels up, the popup must appear with the correct
 * summary, render the six stat rows + OK affordance, and dismiss cleanly
 * back to the overworld on ENTER.
 *
 * Covers two scenarios per the story acceptance criteria:
 *   1. Single-level jump  (L5 → L6, one popup, endLevel=6).
 *   2. Multi-level jump   (L5 → L7, ONE popup with startLevel=5, endLevel=7).
 *
 * Mirrors upstream `LevelUpSummaryState` (one popup per XP grant, no matter
 * how many levels are crossed — see
 * `upstream/tuxemon/monster/monster.py:603-649`).
 *
 * Reviewer comparison target: `qa/screenshots/levelup-popup-single.png`
 * vs `board/.../upstream-levelup-popup.png` — modal layout, header, six
 * alphabetical stat rows, OK affordance.
 */

import { launchGame, setupGame, screenshot, getState } from "./harness";
import { playBattle } from "./battle";
import type { Page } from "@playwright/test";

interface LevelUpPopupDebug {
  monsterName: string;
  startLevel: number;
  endLevel: number;
}

/** Read the popup's getDebugState contribution from the active scene. */
async function getPopupState(page: Page): Promise<LevelUpPopupDebug | null> {
  const state = (await getState(page)) as { levelUpPopup?: LevelUpPopupDebug };
  return state.levelUpPopup ?? null;
}

/** Win a battle whose experience brings our level 5 monster to the target level. */
async function winBattleWithLevelUp(
  page: Page,
  targetLevel: number,
  onSummary: () => Promise<void>,
): Promise<void> {
  await page.evaluate(() => window.A!.spawnBattle("budaye", "rockitten", 5, 2, "grass"));
  await page.waitForFunction(
    () => (window.A!.getState() as { scene?: string }).scene === "CombatScene",
    null,
    { timeout: 15_000 },
  );

  // Pre-seed the COMBAT machine's player monster XP to JUST below the target
  // boundary so the post-faint awardXp grant tips it over. NB: spawnBattle
  // creates a fresh Monster for the battle (independent of session.party[0]),
  // so we have to reach into the live machine — debug.setMonsterXp would
  // mutate session.party[0], the wrong monster.
  // The xpForLevel math is inlined as a cube (medium-fast curve in
  // src/game/combat/formula.ts) — nested arrows inside page.evaluate trigger
  // tsx's `__name` helper which isn't injected into the page context.
  await page.evaluate((target) => {
    const threshold = Math.floor(target * target * target);
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const active: any = (window.A as any).getActiveScene();
    const combat: any = active?.scene?.get?.("CombatScene");
    if (!combat) throw new Error("CombatScene not reachable");
    combat.machine.player.totalXp = threshold - 1;
    /* eslint-enable @typescript-eslint/no-explicit-any */
  }, targetLevel);

  await page.evaluate(() => window.A!.setEnemyHp(1));
  let summaries = 0;
  await playBattle(page, {
    onSummary: async () => {
      summaries++;
      await onSummary();
    },
  });
  if (summaries !== 1) throw new Error(`expected one summary, got ${summaries}`);
}

async function expectPopup(
  page: Page,
  scenario: string,
  expected: LevelUpPopupDebug,
): Promise<void> {
  const state = await getPopupState(page);
  if (!state) throw new Error(`[${scenario}] levelUpPopup state missing`);
  if (state.monsterName !== expected.monsterName) {
    throw new Error(
      `[${scenario}] monsterName=${state.monsterName} expected=${expected.monsterName}`,
    );
  }
  if (state.startLevel !== expected.startLevel) {
    throw new Error(`[${scenario}] startLevel=${state.startLevel} expected=${expected.startLevel}`);
  }
  if (state.endLevel !== expected.endLevel) {
    throw new Error(`[${scenario}] endLevel=${state.endLevel} expected=${expected.endLevel}`);
  }
}

async function main() {
  const { page, close } = await launchGame();
  try {
    // --- Scenario 1: single-level jump L5 → L6 ---
    await setupGame(page);
    await winBattleWithLevelUp(page, 6, async () => {
      await expectPopup(page, "single", { monsterName: "Budaye", startLevel: 5, endLevel: 6 });
      await screenshot(page, "levelup-popup-single");
    });
    console.log("scenario 1 dismissed cleanly back to overworld");

    // --- Scenario 2: multi-level jump L5 → L7 in ONE popup ---
    // Wipe the party first so setupGame's seed doesn't add a SECOND budaye
    // next to the leveled-up one from scenario 1 (CombatScene reads the
    // lead monster off party[0]).
    await page.evaluate(() => window.A!.clearParty());
    await setupGame(page);
    await winBattleWithLevelUp(page, 7, async () => {
      await expectPopup(page, "multi", { monsterName: "Budaye", startLevel: 5, endLevel: 7 });
      await screenshot(page, "levelup-popup-multi");
    });
    console.log("scenario 2 dismissed cleanly back to overworld");

    console.log("OK");
  } finally {
    await close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
