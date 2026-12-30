/**
 * Read each sign in Paper Town with real key presses, from each side that upstream lets a player
 * stand on. The player must stop beside the sign, not on it, and the button must show its text.
 */
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { getEvents, launchGame, setupGame, teleport, type Direction } from "./harness";

const TOWN = "spyder_paper_town";
const SIGNS = [
  { x: 16, y: 12, text: "Buy things here" },
  { x: 12, y: 6, text: "Home sweet home!" },
  { x: 12, y: 1, text: "Welcome to Paper Town" },
  { x: 16, y: 4, text: "Under construction." },
  { x: 12, y: 12, text: "Sunnyside Manor" },
  { x: 28, y: 5, text: "Billie's House" },
];
/** Where the player stands when they face the sign in this direction. */
const SIDES: { facing: Direction; dx: number; dy: number }[] = [
  { facing: "up", dx: 0, dy: 1 },
  { facing: "down", dx: 0, dy: -1 },
  { facing: "left", dx: 1, dy: 0 },
  { facing: "right", dx: -1, dy: 0 },
];
const KEYS = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };

const readBaseline = (file: string) =>
  JSON.parse(readFileSync(`baseline/map/${TOWN}/${file}`, "utf8"));
const reachable = new Set<string>(readBaseline("reach.json").reachable);
const moves: Record<string, string> = readBaseline("walkability.json").moves;

const playerOf = (page: Page) =>
  page.evaluate(() => {
    const { player } = window.A!.getState() as {
      player: { tileX: number; tileY: number; facing: string; pixelX: number; pixelY: number };
    };
    return player;
  });

/** Walk up to the sign with a held key and read it. Returns what went wrong. */
async function readSign(
  page: Page,
  sign: (typeof SIGNS)[number],
  { facing, dx, dy }: (typeof SIDES)[number],
): Promise<string | undefined> {
  const beside = { x: sign.x + dx, y: sign.y + dy };
  // From a tile further back where that is open, so that the key also has a step to stop from.
  const back = { x: beside.x + dx, y: beside.y + dy };
  const start = moves[`${back.x},${back.y}`]?.includes(facing[0]) ? back : beside;
  await teleport(page, TOWN, start.x, start.y);
  await page.keyboard.press(KEYS[facing], { delay: 900 });
  await page.waitForTimeout(100);
  const player = await playerOf(page);
  const isBeside =
    player.pixelX === beside.x * 16 + 8 &&
    player.pixelY === beside.y * 16 &&
    player.facing === facing;
  if (!isBeside) return `the player ends at ${JSON.stringify(player)}`;

  const seen = (await getEvents(page)).length;
  await page.keyboard.press("Space", { delay: 60 });
  await page.waitForTimeout(400);
  const dialog = (await getEvents(page)).slice(seen).find((e) => e.type === "dialog_opened");
  if (!dialog) return "the button does nothing";
  if (!String(dialog.data.text).includes(sign.text)) return `wrong text: ${dialog.data.text}`;
  return undefined;
}

async function main(): Promise<void> {
  const { page, close } = await launchGame();
  try {
    const problems: string[] = [];
    let count = 0;
    for (const sign of SIGNS) {
      for (const side of SIDES) {
        if (!reachable.has(`${sign.x + side.dx},${sign.y + side.dy}`)) continue;
        // A fresh setup also closes the dialog of the last sign.
        await setupGame(page);
        const problem = await readSign(page, sign, side);
        count++;
        if (problem) problems.push(`sign (${sign.x},${sign.y}), facing ${side.facing}: ${problem}`);
      }
    }
    if (problems.length > 0) throw new Error(`\n${problems.join("\n")}`);
    console.log(`paper-town-signs-test: OK, ${count} sides of ${SIGNS.length} signs`);
  } finally {
    await close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
