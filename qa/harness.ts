import { chromium, type Browser, type Page } from "@playwright/test";
import * as fs from "node:fs";
import * as path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Scene } from "phaser";
import type { PerseusProblem } from "../src/game/data/problems";
import type { ProbedMoves } from "../src/game/moveProbe";

export type { PerseusProblem };

export interface DebugEvent {
  type: string;
  time: number;
  data: Record<string, unknown>;
}

export interface SetupGameOptions {
  map?: string;
  tileX?: number;
  tileY?: number;
  scenario?: string;
  gender?: string;
  race?: string;
  monsters?: { slug: string; level: number }[];
  items?: { slug: string; count: number }[];
  money?: number;
  /** Where the clock stands still (default 12). At night the map has a tint. */
  hour?: number;
  /** Intro-phase: scoop dante-talk gate (default "yes"; null to clear). */
  dantefirst?: string | null;
  /** Intro-phase: paper_town bin tutorial gate (default "yes"; null to clear). */
  dantebin?: string | null;
  /** Intro-phase: first-fight resolution gate (default "no"; null to clear). */
  firstfightend?: string | null;
  /**
   * Override / extend default intro-skip variables. Use `null` to explicitly
   * unset a default (e.g. `intro_scoop: null` to drive the scoop cutscene
   * from scratch).
   */
  variables?: Record<string, string | null>;
}

/** Minimal typing for the debug bridge exposed as window.A in the game. */
interface DebugBridgeAPI {
  ready: boolean;
  events: readonly DebugEvent[];
  clearEvents(): void;
  getState(): Record<string, unknown>;
  getActiveScene(): Scene | null;
  interact(): Promise<void>;
  walkTo(x: number, y: number, facing?: string, avoidDoors?: boolean): Promise<void>;
  walkStep(dir: "up" | "down" | "left" | "right"): Promise<{ tileX: number; tileY: number }>;
  face(dir: "up" | "down" | "left" | "right"): Promise<void>;
  selectChoice(index: number): Promise<void>;
  typeAnswer(text: string): Promise<void>;
  submitAnswer(): Promise<void>;
  placePlayer(tileX: number, tileY: number): void;
  probeMoves(framesPerSecond?: number): ProbedMoves;
  startCombat(): Promise<void>;
  setForceStatusApply(on: boolean): void;
  setForceEncounterRoll(on: boolean): void;
  setSuppressEncounters(on: boolean): void;
  setSuppressWander(on: boolean): void;
  spawnBattle(
    playerSlug: string,
    enemySlug: string,
    playerLevel?: number,
    enemyLevel?: number,
    environment?: string,
  ): Promise<void>;
  clearParty(): void;
  setEnemyHp(hp: number): void;
  setMonsterHp(index: number, hp: number): void;
  setMonsterXp(index: number, xp: number): void;
  submitCombatAction(action: unknown): { type: string; message: string }[];
  peekCombatModel(): Record<string, unknown> | null;
  drainNextCombatEvent(): { type: string; message: string } | null;
  waitForIdle(): Promise<void>;
  waitForEvent(type: string): Promise<DebugEvent>;
  teleport(mapKey: string, tileX: number, tileY: number): Promise<void>;
  setVariable(key: string, value: string): void;
  setPlayerName(name: string): void;
  setHour(hour?: number, minute?: number): void;
  openJournal(): void;
  openMonsterInfo(slug: string): void;
  setupGame(opts?: SetupGameOptions): Promise<void>;
  showProblem(problem: PerseusProblem): Promise<void>;
  spawnNpc(
    slug: string,
    spritesheet: string,
    tileX: number,
    tileY: number,
    facing?: "up" | "down" | "left" | "right",
  ): Promise<void>;
  pathfindNpcTo(slug: string, target: string): Promise<void>;
  faceNpc(slug: string, direction: "up" | "down" | "left" | "right"): void;
  removeNpc(slug: string): boolean;
  setPlayerVisible(visible: boolean): void;
}

declare global {
  interface Window {
    A?: DebugBridgeAPI;
  }
}

const GAME_URL = `http://localhost:${process.env.ARITHMON_PORT || "8080"}`;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCREENSHOT_DIR = path.join(__dirname, "screenshots");

// Default headed-browser viewport. The game itself renders at the upstream
// 256×144 native resolution and Phaser's scale manager snaps to the largest
// integer multiple that fits the canvas parent — see src/game/main.ts.
// 1024×600 picks zoom=4 (1024×576 → 24px letterbox vertically), giving us
// a roomy 1024×600 chrome window with the canvas at 256·4 × 144·4 = 1024×576.
const VIEWPORT = { width: 1024, height: 600 };

/** Resolve the chromium executable: env var > `which chromium` > Playwright default. */
function findChromium(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  try {
    return execSync("which chromium", { encoding: "utf-8" }).trim();
  } catch {
    return undefined; // fall through to Playwright bundled
  }
}

/** Launch the game in a headed browser, wait for it to be ready. */
export async function launchGame(): Promise<{
  page: Page;
  close: () => Promise<void>;
}> {
  const browser = await launchBrowser();
  const { page, assertNoErrors } = await openGame(browser);
  return {
    page,
    close: async () => {
      await browser.close();
      assertNoErrors();
    },
  };
}

export function launchBrowser(): Promise<Browser> {
  return chromium.launch({
    headless: process.env.HEADLESS === "1",
    executablePath: findChromium(),
  });
}

/** Open one more game in a running browser. Each game has its own save data. */
export async function openGame(
  browser: Browser,
  viewport = VIEWPORT,
  /** What a page needs before the game loads. */
  prepare: (page: Page) => Promise<void> = async () => {},
): Promise<{ page: Page; assertNoErrors: () => void }> {
  const page = await browser.newPage({ viewport });
  // tsx wraps named functions in a __name helper that the page does not have.
  await page.addInitScript("globalThis.__name = (fn) => fn");
  await page.addInitScript(repeatHeldKey);
  await hideCreditLine(page);

  // Capture browser errors and console errors. Any of these crash the harness
  // as soon as they fire — we want game-runtime errors to blow up the test
  // immediately, not silently log and let the script keep running.
  const browserErrors: string[] = [];
  const fail = (source: string, message: string) => {
    browserErrors.push(message);
    console.error(`[BROWSER ${source}]`, message);
    // Inject the error into the page so any pending evaluate() call rejects,
    // breaking the test out of whatever it was waiting on.
    page
      .evaluate((m) => {
        throw new Error(m);
      }, `Game runtime ${source.toLowerCase()}: ${message}`)
      .catch(() => {
        /* expected — we're forcing the rejection */
      });
  };
  page.on("pageerror", (err) => fail("ERROR", err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") fail("CONSOLE ERROR", msg.text());
  });

  await prepare(page);
  await page.goto(GAME_URL);

  // Wait for the debug bridge to be ready
  await passIntro(page);

  // Fail fast if the game hit errors during startup
  if (browserErrors.length > 0) {
    await browser.close();
    throw new Error(
      `Game threw ${browserErrors.length} error(s) during startup:\n${browserErrors.join("\n")}`,
    );
  }

  return {
    page,
    assertNoErrors: () => {
      if (browserErrors.length > 0) {
        throw new Error(
          `${browserErrors.length} browser error(s) during session:\n${browserErrors.join("\n")}`,
        );
      }
    },
  };
}

/** Our pictures are compared with upstream's pixel by pixel, so the game must fill the window. */
export async function hideCreditLine(page: Page): Promise<void> {
  await page.addInitScript(() =>
    document.addEventListener("DOMContentLoaded", () => {
      document.getElementById("credit-line")!.style.display = "none";
    }),
  );
}

/** Runs in the page. A real keyboard repeats the last key that went down. Playwright's does not. */
function repeatHeldKey(): void {
  const DELAY_MS = 400;
  const EVERY_MS = 33;
  let held: KeyboardEvent | undefined;
  let timer = 0;
  const stop = () => {
    held = undefined;
    clearTimeout(timer);
  };
  const repeat = () => {
    if (!held) return;
    const { key, code, keyCode, shiftKey } = held;
    const init = { key, code, keyCode, shiftKey, repeat: true, bubbles: true, cancelable: true };
    (document.activeElement ?? window).dispatchEvent(new KeyboardEvent("keydown", init));
    timer = window.setTimeout(repeat, EVERY_MS);
  };
  const onDown = (event: KeyboardEvent) => {
    if (!event.isTrusted || event.repeat) return;
    stop();
    held = event;
    timer = window.setTimeout(repeat, DELAY_MS);
  };
  // Before the listeners of the game, which can end the event.
  window.addEventListener("keydown", onDown, true);
  window.addEventListener("keyup", ({ code }) => code === held?.code && stop(), true);
  window.addEventListener("blur", stop);
}

/** The game starts with a picture that waits for any key. Go on to the title. */
async function passIntro(page: Page): Promise<void> {
  await page.waitForFunction(() => window.A?.ready, null, { timeout: 30_000 });
  await setHour(page, 12); // Pictures must not depend on the time of day.
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.A!.getState().scene === "TitleScene", null, {
    timeout: 30_000,
  });
}

/** Load the page again, up to the title. */
export async function reloadGame(page: Page): Promise<void> {
  await page.reload();
  await passIntro(page);
}

/** Get a snapshot of the current game state. */
export async function getState(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate(() => window.A!.getState());
}

/** Walk the player to a tile using A* pathfinding. `avoidDoors`: never onto an exit of the map. */
export async function walkTo(
  page: Page,
  x: number,
  y: number,
  facing?: string,
  avoidDoors = false,
): Promise<void> {
  await page.evaluate(
    ({ x, y, facing, avoidDoors }) => window.A!.walkTo(x, y, facing, avoidDoors),
    { x, y, facing, avoidDoors },
  );
}

const SIDES = [
  { dx: 0, dy: 1, facing: "up" },
  { dx: 0, dy: -1, facing: "down" },
  { dx: 1, dy: 0, facing: "left" },
  { dx: -1, dy: 0, facing: "right" },
];

/** Walk next to a character and look at it, on this map. One that wanders then stands still. */
export async function walkToNpc(page: Page, slug: string): Promise<void> {
  const look = async () => {
    const { npcs, player } = (await getState(page)) as {
      npcs: { slug: string; tileX: number; tileY: number }[];
      player: { tileX: number; tileY: number; facing: string };
    };
    const npc = npcs.find((n) => n.slug === slug);
    if (!npc) throw new Error(`${slug} is not on the map`);
    return { npc, player };
  };
  for (let attempt = 0; attempt < 40; attempt++) {
    const { npc } = await look();
    const { dx, dy, facing } = SIDES[attempt % SIDES.length];
    // No path, or the character is there: try the next side.
    await walkTo(page, npc.tileX + dx, npc.tileY + dy, facing, true).catch(() => {});
    await page.waitForTimeout(300); // It finishes a step that it had begun.
    const now = await look();
    const isBeside =
      now.npc.tileX + dx === now.player.tileX && now.npc.tileY + dy === now.player.tileY;
    if (isBeside && now.player.facing === facing) return;
  }
  throw new Error(`cannot get next to ${slug}`);
}

/** Simulate pressing the interact button. */
export async function interact(page: Page): Promise<void> {
  await page.evaluate(() => window.A!.interact());
}

/** Select a dialog choice by 0-based index. */
export async function selectChoice(page: Page, index: number): Promise<void> {
  await page.evaluate((i) => window.A!.selectChoice(i), index);
}

/**
 * Walk the player one tile in the given direction, by the same rule as the arrow keys.
 * Returns the player's tile position after the step.
 */
export async function walkStep(
  page: Page,
  dir: "up" | "down" | "left" | "right",
): Promise<{ tileX: number; tileY: number }> {
  return page.evaluate(
    (d) => window.A!.walkStep(d as "up" | "down" | "left" | "right"),
    dir,
  ) as Promise<{ tileX: number; tileY: number }>;
}

/** Trigger a wild combat encounter immediately. */
export async function startCombat(page: Page): Promise<void> {
  await page.evaluate(() => window.A!.startCombat());
}

/** On the name entry screen: type a name in place of the one there, and choose END. */
export async function enterName(page: Page, name: string): Promise<void> {
  await page.waitForTimeout(100);
  for (let i = 0; i < 15; i++) await page.keyboard.press("Backspace");
  await page.keyboard.type(name);
  // The cursor starts on A. RANDOM and END are before it.
  for (const key of ["ArrowLeft", "ArrowLeft", "Enter"]) await page.keyboard.press(key);
}

/** Wait until the event engine is no longer blocking. */
export async function waitForIdle(page: Page): Promise<void> {
  await page.evaluate(() => window.A!.waitForIdle());
}

/** Wait for a specific event type. Returns the matching event. */
export async function waitForEvent(page: Page, type: string): Promise<DebugEvent> {
  return page.evaluate((t) => window.A!.waitForEvent(t), type) as Promise<DebugEvent>;
}

/** Get all events from the rolling buffer. */
export async function getEvents(page: Page): Promise<DebugEvent[]> {
  return page.evaluate(() => [...window.A!.events]) as Promise<DebugEvent[]>;
}

/** Teleport the player to a specific map and tile. Skips cutscenes/menus. */
export async function teleport(
  page: Page,
  mapKey: string,
  tileX: number,
  tileY: number,
): Promise<void> {
  await page.evaluate(({ mapKey, tileX, tileY }) => window.A!.teleport(mapKey, tileX, tileY), {
    mapKey,
    tileX,
    tileY,
  });
}

/**
 * Scripts that import files of the game must get the same copies that the game uses. After an edit in `src/`,
 * the dev server gives out second copies, and what a script changes there does nothing.
 */
export async function assertOwnModules(page: Page): Promise<void> {
  const isSame = await page.evaluate(async () => {
    const { session } = await import("/src/game/session.ts" as string);
    const name = `qa_${Date.now()}`;
    window.A!.setVariable(name, "yes");
    const isSet = session.player.gameVariables.get(name) === "yes";
    session.player.gameVariables.remove(name);
    return isSet;
  });
  if (!isSame) throw new Error("Files in src/ changed since the dev server started. Restart it.");
}

/** Set a game variable via the debug bridge. */
export async function setVariable(page: Page, key: string, value: string): Promise<void> {
  await page.evaluate(({ key, value }) => window.A!.setVariable(key, value), { key, value });
}

/** Stop the clock at this time. Night is from 20:00 to 3:59. */
export async function setHour(page: Page, hour: number, minute = 0): Promise<void> {
  await page.evaluate(([h, m]) => window.A!.setHour(h, m), [hour, minute]);
}

/** Take a screenshot, saved to qa/screenshots/<name>.png. Returns the file path. */
export async function screenshot(page: Page, name: string): Promise<string> {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
  await page.screenshot({ path: filePath });
  return filePath;
}

/**
 * Skip the intro sequence and teleport to a ready-to-play state.
 * Sets character creation variables, adds starter monster(s), and teleports.
 *
 * Usage:
 *   const { page, close } = await launchGame();
 *   await setupGame(page, { map: "spyder_cotton_town", tileX: 20, tileY: 20 });
 */
export async function setupGame(page: Page, opts: SetupGameOptions = {}): Promise<void> {
  await page.evaluate((o) => window.A!.setupGame(o), opts);
}

/** Launch MathProblemScene with a specific problem, bypassing combat/encounter flow. */
export async function showProblem(page: Page, problem: PerseusProblem): Promise<void> {
  await page.evaluate((p) => window.A!.showProblem(p), problem);
  await waitForTaps(page);
}

/** A problem that just opened, or whose hint just closed, takes no taps for a moment (STORY-0551). */
export async function waitForTaps(page: Page): Promise<void> {
  await page.waitForFunction(
    () => (window.A!.getState() as { mathProblem?: { takesTaps: boolean } }).mathProblem?.takesTaps,
  );
}

/** Type an answer into the math problem scene via the debug bridge. */
export async function typeAnswer(page: Page, text: string): Promise<void> {
  await page.evaluate((t) => window.A!.typeAnswer(t), text);
}

/** Submit the current math problem answer via the debug bridge. */
export async function submitAnswer(page: Page): Promise<void> {
  await page.evaluate(() => window.A!.submitAnswer());
}

export type Direction = "up" | "down" | "left" | "right";

/**
 * Spawn an NPC at a tile via the real create_npc action, with
 * `assets/sprites/<spritesheet>.png` as its picture.
 */
export async function spawnNpc(
  page: Page,
  slug: string,
  spritesheet: string,
  tileX: number,
  tileY: number,
  facing: Direction = "down",
): Promise<void> {
  await page.evaluate(
    ({ slug, spritesheet, tileX, tileY, facing }) =>
      window.A!.spawnNpc(slug, spritesheet, tileX, tileY, facing),
    { slug, spritesheet, tileX, tileY, facing },
  );
}

/** Run a real pathfind_to_char action for a previously-spawned NPC. */
export async function pathfindNpcTo(page: Page, slug: string, target: string): Promise<void> {
  await page.evaluate(({ slug, target }) => window.A!.pathfindNpcTo(slug, target), {
    slug,
    target,
  });
}

/** Face an already-spawned NPC in a direction via the real char_face action. */
export async function faceNpc(page: Page, slug: string, direction: Direction): Promise<void> {
  await page.evaluate(({ slug, direction }) => window.A!.faceNpc(slug, direction), {
    slug,
    direction,
  });
}

/** Despawn an NPC previously created via spawnNpc. Resolves to true if removed. */
export async function removeNpc(page: Page, slug: string): Promise<boolean> {
  return page.evaluate((s) => window.A!.removeNpc(s), slug);
}

/** Toggle the player sprite's visibility. Camera still follows the player tile. */
export async function setPlayerVisible(page: Page, visible: boolean): Promise<void> {
  await page.evaluate((v) => window.A!.setPlayerVisible(v), visible);
}

export interface SetupNpcStageOptions {
  /** Map to use as the neutral stage (default: "qa_npc_stage"). */
  map?: string;
  /** Player spawn tile X (default: 5, center of qa_npc_stage). */
  tileX?: number;
  /** Player spawn tile Y (default: 5, center of qa_npc_stage). */
  tileY?: number;
  /** Whether to hide the player sprite (default: true). */
  hidePlayer?: boolean;
}

/**
 * Boot the game into a dedicated neutral interior (qa_npc_stage — a clone
 * of spyder_cotton_house1 with all event objects stripped) and hide the
 * player. Real OverworldScene, real collisions, real pathfinding grid;
 * nothing on the map spawns NPCs or fires events, so spawned QA subjects
 * are unobstructed.
 *
 * Camera follows the (invisible) player tile, so spawn NPCs on or near
 * (tileX, tileY) to keep them in frame.
 */
export async function setupNpcStage(
  page: Page,
  opts: SetupNpcStageOptions = {},
): Promise<{ tileX: number; tileY: number }> {
  const map = opts.map ?? "qa_npc_stage";
  const tileX = opts.tileX ?? 5;
  const tileY = opts.tileY ?? 5;
  await setupGame(page, { map, tileX, tileY });
  if (opts.hidePlayer !== false) {
    await setPlayerVisible(page, false);
  }
  return { tileX, tileY };
}

const NATIVE = { width: 256, height: 144 };

/** Stop animated tiles at this time after the map opened, so that two pictures show the same frame. */
export async function freezeTiles(page: Page, ms: number): Promise<void> {
  await page.evaluate((ms) => {
    for (const child of window.A!.getActiveScene()!.children.list) {
      if (child.type !== "TilemapLayer") continue;
      const layer = child as Phaser.Tilemaps.TilemapLayer;
      layer.timePaused = true;
      layer.timeElapsed = ms;
    }
  }, ms);
}

/**
 * Screenshot the game at its native 256x144, the size of the upstream baseline images.
 * Use `zoom` 5 for a baseline of 1280x720.
 */
export async function nativeScreenshot(page: Page, file: string, zoom = 1): Promise<void> {
  const viewport = page.viewportSize() ?? VIEWPORT;
  const size = { width: NATIVE.width * zoom, height: NATIVE.height * zoom };
  await page.setViewportSize(size);
  await page.waitForFunction(
    // Text boxes have canvases of their own, which can be hidden.
    (width) =>
      [...document.querySelectorAll("canvas")].some(
        (canvas) => canvas.getBoundingClientRect().width === width,
      ),
    size.width,
  );
  await page.waitForTimeout(100);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file });
  await page.setViewportSize(viewport);
}

/**
 * Write one image with upstream, ours and the difference next to each other, 768 pixels wide each.
 * Both pictures are 256x144 or both 1280x720.
 * `shift` is how far our picture is from upstream, in pixels. `differing` is the share of
 * pixels that still differ after that shift, from 0 to 1.
 */
export async function writeSideBySide(
  page: Page,
  upstreamPng: string,
  oursPng: string,
  outFile: string,
): Promise<{ differing: number; shift: { x: number; y: number } }> {
  const [upstream, ours] = [upstreamPng, oursPng].map(
    (file) => `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`,
  );
  const { dataUrl, differing, shift } = await page.evaluate(
    async ({ upstream, ours }) => {
      const top = 20;
      const images = await Promise.all(
        [upstream, ours].map(async (src) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          return image;
        }),
      );
      const { width, height } = images[0];
      const scale = 768 / width;
      const pixels = images.map((image) => {
        if (image.width !== width || image.height !== height) {
          throw new Error(`image is ${image.width}x${image.height}, not ${width}x${height}`);
        }
        const g = new OffscreenCanvas(width, height).getContext("2d")!;
        g.drawImage(image, 0, 0);
        return g.getImageData(0, 0, width, height);
      });
      const [a, b] = pixels;
      /** Largest channel difference between a pixel and its shifted twin, or 0 off the edge. */
      const deltaAt = (x: number, y: number, dx: number, dy: number): number => {
        if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) return 0;
        const i = (y * width + x) * 4;
        const j = ((y + dy) * width + x + dx) * 4;
        return Math.max(...[0, 1, 2].map((c) => Math.abs(a.data[i + c] - b.data[j + c])));
      };
      // A camera offset would hide each other difference, so find the shift that fits best.
      const reach = 16;
      /** Stops counting at `limit`, because most shifts are far off. */
      const misfit = (dx: number, dy: number, limit = Infinity): number => {
        let count = 0;
        for (let y = reach; y < height - reach && count < limit; y += 3) {
          for (let x = reach; x < width - reach; x += 3) if (deltaAt(x, y, dx, dy) > 24) count++;
        }
        return count;
      };
      const shift = { x: 0, y: 0 };
      let best = misfit(0, 0);
      for (let dy = -reach; dy <= reach && best > 0; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const count = misfit(dx, dy, best);
          if (count >= best) continue;
          best = count;
          [shift.x, shift.y] = [dx, dy];
        }
      }
      const difference = new ImageData(width, height);
      let count = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const delta = deltaAt(x, y, shift.x, shift.y);
          const differs = delta > 24;
          if (differs) count++;
          // Matching pixels stay as a dim copy of upstream, to show where the difference is.
          const dim = (a.data[i] + a.data[i + 1] + a.data[i + 2]) / 9;
          difference.data.set(differs ? [255, 255 - delta, 0, 255] : [dim, dim, dim, 255], i);
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = (width * scale + 8) * 3;
      canvas.height = height * scale + top;
      const g = canvas.getContext("2d")!;
      g.imageSmoothingEnabled = false;
      g.fillStyle = "#222";
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.font = "14px sans-serif";
      for (const [i, [label, data]] of (
        [
          ["Upstream", a],
          ["Ours", b],
          [`Difference, with ours moved back by ${shift.x},${shift.y} px`, difference],
        ] as [string, ImageData][]
      ).entries()) {
        const x = i * (width * scale + 8);
        const panel = new OffscreenCanvas(width, height);
        panel.getContext("2d")!.putImageData(data, 0, 0);
        g.drawImage(panel, x, top, width * scale, height * scale);
        g.fillStyle = "#fff";
        g.fillText(label, x + 4, 15);
      }
      return { dataUrl: canvas.toDataURL("image/png"), differing: count / (width * height), shift };
    },
    { upstream, ours },
  );
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, Buffer.from(dataUrl.split(",")[1], "base64"));
  return { differing, shift };
}
