import type { Page } from "@playwright/test";
import type { ProblemWidget } from "../src/game/data/problems";
import { waitForTaps } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** What the player sees of a battle, whichever scene is on top of it. */
interface BattleView {
  /** `math` and `summary` are screens on top of the battle. */
  screen: "main" | "techniques" | "party" | "math" | "summary" | "text" | "over";
  text: string;
  selected: number;
  /** Row of the first technique that takes health and that we can pay, or of RECHARGE. */
  wanted: number;
  widget?: ProblemWidget;
}

export interface PlayedBattle {
  /** Each text once, in order. */
  texts: string[];
  /** Problems answered. */
  recharges: number;
}

export interface PlayBattleOptions {
  /** Runs while a level-up summary is open. */
  onSummary?: () => Promise<void>;
  /** How much faster than real time. */
  speed?: number;
}

async function viewBattle(page: Page, speed: number): Promise<BattleView> {
  return page.evaluate((speed) => {
    const top = (window.A as any).getActiveScene();
    const get = (key: string) => top.scene.get(key);
    const combat = get("CombatScene");
    const view = { text: "", selected: 0, wanted: 0 };
    const isShown = (scene: any) => scene.scene.isActive();
    if (isShown(get("MathProblemScene"))) {
      const { problem, resolved } = get("MathProblemScene");
      if (resolved) return { ...view, screen: "text" as const };
      return {
        ...view,
        screen: "math" as const,
        widget: Object.values(problem.question.widgets)[0] as any,
      };
    }
    if (isShown(get("LevelUpPopupScene"))) return { ...view, screen: "summary" as const };
    if (isShown(get("PickMonsterScene"))) {
      return { ...view, screen: "party" as const };
    }
    // Paused, or on its way in or out.
    if (!isShown(combat)) {
      const isOver = !combat.scene.isPaused();
      return { ...view, screen: isOver ? ("over" as const) : ("text" as const) };
    }
    combat.time.timeScale = combat.tweens.timeScale = speed;
    const { machine, menuMode } = combat;
    view.text = combat.messageText.text;
    if (menuMode === "main") {
      return { ...view, screen: "main" as const, selected: combat.mainRow * 2 + combat.mainCol };
    }
    if (menuMode === "techniques") {
      const { techniques } = machine.player;
      const row = techniques.findIndex(
        (t: any) =>
          t.dpCost <= machine.darkPower &&
          t.effects.some((e: any) => ["damage", "splash"].includes(e.kind)),
      );
      return {
        ...view,
        screen: "techniques" as const,
        selected: combat.techSelected,
        wanted: row < 0 ? techniques.length : row,
      };
    }
    return { ...view, screen: "text" as const };
  }, speed);
}

/** The keys that answer a problem correctly. */
export function answerKeys(widget: ProblemWidget): string[] {
  switch (widget.type) {
    case "numeric-input": {
      const answer = widget.options.answers.find((a) => a.status === "correct")!;
      return [...String(answer.value), "Enter"];
    }
    case "radio": {
      const index = widget.options.choices.findIndex((c) => c.correct);
      return [...Array<string>(index).fill("ArrowRight"), "Enter"];
    }
    case "dropdown": {
      const index = widget.options.choices.findIndex((c) => c.correct);
      return [...Array<string>(index + 1).fill("ArrowDown"), "Enter"];
    }
    case "multi-input":
      return widget.options.fields.flatMap(({ answer }) => [...String(answer), "Enter"]);
    case "comparison":
      return [widget.options.answer];
    case "number-line": {
      const { range, start = range[0], step, answer } = widget.options;
      const steps = Math.round((answer - start) / step);
      const key = steps < 0 ? "ArrowLeft" : "ArrowRight";
      return [...Array<string>(Math.abs(steps)).fill(key), "Enter"];
    }
  }
}

/** Play the open battle to its end with real keys: attack, and answer problems for Dark Power. */
export async function playBattle(
  page: Page,
  { onSummary, speed = 6 }: PlayBattleOptions = {},
): Promise<PlayedBattle> {
  const played: PlayedBattle = { texts: [], recharges: 0 };
  await page.waitForFunction(() => {
    const scene = (window.A as any).getActiveScene();
    return scene.scene.get("CombatScene").scene.isActive();
  });
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    const view = await viewBattle(page, speed);
    const { texts } = played;
    if (view.text && view.text !== texts[texts.length - 1]) texts.push(view.text);
    switch (view.screen) {
      case "over":
        return played;
      case "text":
        await page.waitForTimeout(20);
        break;
      case "main":
        await page.keyboard.press(view.selected === 0 ? "Enter" : "ArrowLeft");
        break;
      case "party":
        // Mashed keys choose nobody.
        await page.waitForTimeout(500);
        await page.keyboard.press("Enter");
        break;
      case "techniques":
        await page.keyboard.press(view.selected === view.wanted ? "Enter" : "ArrowDown");
        break;
      case "summary":
        await onSummary?.();
        await page.keyboard.press("Enter");
        break;
      case "math":
        await waitForTaps(page);
        for (const key of answerKeys(view.widget!)) await page.keyboard.press(key);
        played.recharges++;
        break;
    }
    await page.waitForTimeout(20);
  }
  throw new Error(`The battle did not end. Its texts: ${JSON.stringify(played.texts)}`);
}

/** The player's money, read from the session. */
export async function money(page: Page): Promise<number> {
  return page.evaluate(() => (window.A!.getState() as any).session.money);
}

/** Not where an old save without a place wakes, so a check sees whether the stored place is used. */
export const WHITEOUT_PLACE = { mapKey: "spyder_cotton_cafe", tileX: 1, tileY: 10 };

/** Store the place as the nurse does. Needs the map. An `import` in the page can give a second session. */
export async function setWhiteoutPlace(page: Page): Promise<void> {
  await page.evaluate((place) => {
    (window.A as any).getActiveScene().buildDebugContext().session.faintTeleport = place;
  }, WHITEOUT_PLACE);
}
