/**
 * Show a baseline screenshot next to our game on the same map and tile.
 *
 *   npx tsx qa/side-by-side.ts <baseline.png> --map <map> --tile x,y [--facing up]
 *     [--var name=value] [--out dir] [--tile-time ms]
 *
 * Animated tiles stand still at --tile-time, by default at their first frame. If only a flower or a
 * sign differs, try other times: flowers change each 250 ms, the mart sign each 150 ms.
 *
 * For a battle, menu or dialog, drive the game in a script and call
 * `nativeScreenshot` and `writeSideBySide` from the harness.
 */
import * as path from "node:path";
import { parseArgs } from "node:util";
import {
  freezeTiles,
  getState,
  launchGame,
  nativeScreenshot,
  setupGame,
  writeSideBySide,
  type Direction,
} from "./harness";

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      map: { type: "string" },
      tile: { type: "string" },
      facing: { type: "string", default: "down" },
      var: { type: "string", multiple: true, default: [] },
      out: { type: "string" },
      "tile-time": { type: "string", default: "0" },
    },
  });
  const [upstreamPng] = positionals;
  const [tileX, tileY] = (values.tile ?? "").split(",").map(Number);
  if (!upstreamPng || !values.map || !Number.isInteger(tileX) || !Number.isInteger(tileY)) {
    throw new Error("usage: side-by-side.ts <baseline.png> --map <map> --tile x,y");
  }
  const facing = ["up", "down", "left", "right"].find((dir) => dir === values.facing);
  if (!facing) throw new Error(`bad --facing ${values.facing}`);
  const variables = Object.fromEntries(
    values.var.map((pair) => {
      const [name, ...value] = pair.split("=");
      return [name, value.join("=")];
    }),
  );
  const name = path.basename(upstreamPng, ".png");
  const outDir = values.out ?? path.join("qa", "screenshots", "side-by-side", values.map);

  const { page, close } = await launchGame();
  try {
    await setupGame(page, { map: values.map, tileX, tileY, variables });
    await page.evaluate((dir) => window.A!.face(dir), facing as Direction);
    await page.waitForTimeout(700); // past the fade-in
    await freezeTiles(page, Number(values["tile-time"]));
    const oursPng = path.join(outDir, `${name}-ours.png`);
    await nativeScreenshot(page, oursPng);
    const { mapKey, player } = await getState(page);
    const sideBySide = path.join(outDir, `${name}-side-by-side.png`);
    const { differing, shift } = await writeSideBySide(page, upstreamPng, oursPng, sideBySide);
    console.log(`Ours: ${mapKey} ${JSON.stringify(player)}`);
    console.log(`Side by side: ${sideBySide}`);
    if (shift.x !== 0 || shift.y !== 0) {
      console.log(`DIFFERENCE: our picture is ${shift.x},${shift.y} px away from upstream`);
    }
    console.log(`Pixels that differ: ${(differing * 100).toFixed(1)}% (a hint, not a verdict)`);
  } finally {
    await close();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(2);
});
