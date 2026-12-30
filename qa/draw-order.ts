/**
 * Check what is drawn in front of what, on each map that is a copy of upstream's.
 *
 *   npx tsx qa/draw-order.ts [map ...]
 *
 * It reads the display list of the running game, not the depth values. On each map it puts the
 * player on every tile that a step leads to, and halfway through every step, also next to every
 * character that the map's events can create. The rules are in `findFaults`. Then it plays the
 * daycare with real keys. See baseline/mechanic/draw-order.
 *
 * Exit code: 0 no faults, 1 faults, 2 the check did not run.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import type { Browser, Page } from "@playwright/test";
import type { GameObjects, Tilemaps } from "phaser";
import type { EventDef } from "../src/game/event/types";
import type { ProbedMoves } from "../src/game/moveProbe";
import type { Walker } from "../src/game/world/walker";
import { getState, launchBrowser, openGame, setupGame, type Direction } from "./harness";

const PAGES = 4;
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DAYCARE = "spyder_paper_daycare";
const PIPER = "spyder_grannypiper";

/** The private parts of OverworldScene that this check drives. */
interface Overworld {
  player: GameObjects.Sprite;
  playerWalker: Walker;
  npcs: Map<string, Walker & { slug: string; sprite: GameObjects.Sprite }>;
  mapKey: string;
  /** While this is set, the scene draws but nothing moves. */
  inCombat: boolean;
  children: GameObjects.DisplayList;
  cache: { tilemap: { get(key: string): { data: TiledMap } } };
  drawWalkers(): void;
  debugProbeMoves(framesPerSecond: number): ProbedMoves;
  debugSpawnNpc(slug: string, sheet: string, x: number, y: number): Promise<void>;
  debugRemoveNpc(slug: string): boolean;
  buildDebugContext(): { addEvents(events: EventDef[]): void };
}

interface TiledMap {
  width: number;
  layers: { type: string; data: number[] }[];
}

/** Lives in the page as `window.drawOrder`. */
interface Checker {
  scene(): Overworld;
  /** What is wrong in the frame as it is now, for this character or for all. */
  findFaults(only?: GameObjects.Sprite): string[];
}

/** A character that an event of the map creates, and where. */
interface Placement {
  slug: string;
  sheet: string;
  x: number;
  y: number;
}

/** The maps whose tiles are upstream's. */
function copiedMaps(): string[] {
  const file = path.join(ROOT, "board/campaign/inventory.json");
  const { maps } = JSON.parse(fs.readFileSync(file, "utf-8")) as {
    maps: { ours?: string; tileDiffs?: number }[];
  };
  return maps.flatMap(({ ours, tileDiffs }) => (ours && tileDiffs === 0 ? [ours] : []));
}

function placements(map: string): Placement[] {
  const file = path.join(ROOT, "public/assets/events", `${map}.yaml`);
  if (!fs.existsSync(file)) return [];
  const npcs = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/game/data/npcs.json"), "utf-8"),
  ) as Record<string, { spritesheet?: string } | undefined>;
  const found = new Map<string, Placement>();
  const calls = fs.readFileSync(file, "utf-8").matchAll(/create_npc (\w+),(\d+),(\d+)/g);
  for (const [call, slug, x, y] of calls) {
    const sheet = npcs[slug]?.spritesheet;
    if (!sheet) {
      console.log(`NOT CHECKED ${map}: ${slug} has no picture`);
      continue;
    }
    found.set(call, { slug, sheet, x: Number(x), y: Number(y) });
  }
  return [...found.values()];
}

/** Runs in the page. */
function installChecker(): void {
  const TILE = 16;
  const GROUND_LAYERS = 3; // upstream's SPRITE_LAYER_INDEX, and the layers below it
  const TILE_ID = 0x1fffffff; // without the flip flags

  const scene = () => window.A!.getActiveScene() as unknown as Overworld;

  const findFaults = (only?: GameObjects.Sprite): string[] => {
    const world = scene();
    world.children.queueDepthSort();
    world.children.depthSort();
    const list = world.children.list;
    const place = new Map(list.map((object, index) => [object, index]));
    const characters = [
      { name: "player", sprite: world.player },
      ...[...world.npcs.values()].map(({ slug, sprite }) => ({ name: slug, sprite })),
    ]
      .filter(({ sprite }) => sprite.visible)
      .map(({ name, sprite }) => {
        const { left, right, top, bottom } = sprite.getBounds();
        return { name, sprite, left, right, top, bottom, index: place.get(sprite)! };
      });
    const faults: string[] = [];
    const at = ({ name, left, bottom }: (typeof characters)[number]) =>
      `${name} at ${left / TILE},${bottom / TILE - 1}`;

    // The character further down is in front.
    for (const [i, a] of characters.entries()) {
      for (const b of characters.slice(i + 1)) {
        if (only && a.sprite !== only && b.sprite !== only) continue;
        const isApart =
          a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        if (isApart || a.bottom === b.bottom) continue;
        const [front, back] = a.bottom > b.bottom ? [a, b] : [b, a];
        if (front.index < back.index) faults.push(`${at(back)} is drawn over ${at(front)}`);
      }
    }

    // A tile above the third layer covers feet that are in its row or higher, and nothing else does.
    const { width, layers } = world.cache.tilemap.get(`map-${world.mapKey}`).data;
    const tileLayers = layers.filter(({ type }) => type === "tilelayer");
    const drawn = list.filter(
      (object): object is Tilemaps.TilemapLayer => object.type === "TilemapLayer",
    );
    for (const character of characters) {
      if (only && character.sprite !== only) continue;
      const { left, right, top, bottom, index } = character;
      for (let y = Math.max(0, Math.floor(top / TILE)); y * TILE < bottom; y++) {
        for (let x = Math.max(0, Math.floor(left / TILE)); x * TILE < right && x < width; x++) {
          for (const [layer, { data }] of tileLayers.entries()) {
            const id = data[y * width + x] & TILE_ID;
            if (!id) continue;
            const isOver = drawn.some(
              (object) =>
                place.get(object)! > index &&
                object.visible &&
                object.getTileAtWorldXY((x + 0.5) * TILE, (y + 0.5) * TILE)?.index === id,
            );
            const covers = layer >= GROUND_LAYERS && bottom <= (y + 1) * TILE;
            // The same picture can be on two layers of a tile. Then one of them tells nothing.
            const isTwice = tileLayers.some(
              (other, i) => i !== layer && (other.data[y * width + x] & TILE_ID) === id,
            );
            if (isOver === covers || isTwice) continue;
            const verb = isOver ? "covers" : "does not cover";
            faults.push(`tile ${x},${y} of layer ${layer + 1} ${verb} ${at(character)}`);
          }
        }
      }
    }
    return faults;
  };
  (window as unknown as { drawOrder: Checker }).drawOrder = { scene, findFaults };
}

/** Runs in the page, on a map that stands still. Returns the faults, and how much it looked at. */
async function checkMap(todo: Placement[]): Promise<{ faults: string[]; looks: number }> {
  const { scene, findFaults } = (window as unknown as { drawOrder: Checker }).drawOrder;
  const world = scene();
  const steps = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  const names = { u: "up", d: "down", l: "left", r: "right" } as const;
  type Letter = keyof typeof steps;
  const faults = new Set<string>();
  let looks = 0;

  const look = (only: GameObjects.Sprite) => {
    world.drawWalkers();
    // The order of creation must not decide. So try the character as the first one and as the last.
    for (const move of ["sendToBack", "bringToTop"] as const) {
      world.children[move](only);
      for (const fault of findFaults(only)) faults.add(fault);
      looks++;
    }
  };

  const { moves } = world.debugProbeMoves(60);
  const open = Object.entries(moves).flatMap(([key, letters]) => {
    const [x, y] = key.split(",").map(Number);
    return [...letters].map((letter) => ({ x, y, letter: letter as Letter }));
  });
  const stand = (walker: Walker, x: number, y: number) => {
    walker.tileX = x;
    walker.tileY = y;
    walker.step = undefined;
  };
  /** Look at the player on each open tile, and in the middle of each step, that `isNear` allows. */
  const tour = (isNear: (x: number, y: number) => boolean) => {
    const { playerWalker } = world;
    const seen = new Set<string>();
    for (const { x, y, letter } of open) {
      const [dx, dy] = steps[letter];
      if (!isNear(x, y) && !isNear(x + dx, y + dy)) continue;
      for (const [tileX, tileY] of [
        [x, y],
        [x + dx, y + dy],
      ]) {
        const key = `${tileX},${tileY}`;
        if (seen.has(key)) continue;
        seen.add(key);
        stand(playerWalker, tileX, tileY);
        look(world.player);
      }
      stand(playerWalker, x, y);
      playerWalker.step = { from: { x, y }, dir: names[letter], speed: 3.75, progress: 0.5 };
      look(world.player);
      playerWalker.step = undefined;
    }
  };

  tour(() => true);
  for (const { slug, sheet, x, y } of todo) {
    world.debugRemoveNpc(slug);
    await world.debugSpawnNpc(slug, sheet, x, y);
    const npc = world.npcs.get(slug)!;
    const { left, right, top, bottom } = npc.sprite.getBounds();
    const isNear = (tileX: number, tileY: number) =>
      tileX * 16 >= left - 16 &&
      tileX * 16 <= right &&
      tileY * 16 >= top - 16 &&
      tileY * 16 <= bottom + 16;
    look(npc.sprite);
    tour(isNear);
    // Now the character is the one that walks.
    for (const { letter } of open.filter((move) => move.x === x && move.y === y)) {
      npc.step = { from: { x, y }, dir: names[letter], speed: 3.75, progress: 0.5 };
      tour(isNear);
      npc.step = undefined;
    }
  }
  return { faults: [...faults], looks };
}

async function openMap(page: Page, map: string, tileX: number, tileY: number): Promise<void> {
  await setupGame(page, { map, tileX, tileY });
  await page.evaluate(installChecker);
}

/** Play for real, and look at each frame that the browser shows until `done` is over. */
async function watch(page: Page, play: () => Promise<void>): Promise<string[]> {
  await page.evaluate(() => {
    const w = window as unknown as { drawOrder: Checker; seen?: Set<string>; frames: number };
    const seen = new Set<string>();
    w.seen = seen;
    w.frames = 0;
    const next = () => {
      if (w.seen !== seen) return;
      w.frames++;
      for (const fault of w.drawOrder.findFaults()) seen.add(fault);
      requestAnimationFrame(next);
    };
    next();
  });
  await play();
  const { faults, frames } = await page.evaluate(() => {
    const w = window as unknown as { seen?: Set<string>; frames: number };
    const faults = [...w.seen!];
    w.seen = undefined;
    return { faults, frames: w.frames };
  });
  if (frames < 10) throw new Error(`saw only ${frames} frames`);
  return faults;
}

async function holdArrow(page: Page, dir: Direction, x: number, y: number): Promise<void> {
  const key = `Arrow${dir[0].toUpperCase()}${dir.slice(1)}`;
  await page.keyboard.down(key);
  await page.waitForFunction(
    ({ x, y }) => {
      const { player } = window.A!.getState() as { player: { tileX: number; tileY: number } };
      return player.tileX === x && player.tileY === y;
    },
    { x, y },
    { timeout: 10_000 },
  );
  await page.keyboard.up(key);
  await page.waitForFunction(
    () => !(window.A!.getState() as { player: { isMoving: boolean } }).player.isMoving,
  );
}

/** Around Granny Piper, who stands at 3,6. */
async function walkAroundPiper(page: Page): Promise<void> {
  await holdArrow(page, "right", 4, 7);
  await holdArrow(page, "up", 4, 5);
  await holdArrow(page, "left", 2, 5);
  await holdArrow(page, "down", 2, 7);
  await holdArrow(page, "right", 3, 7);
}

/** Run actions, written as in an events file, once, in the game's event engine. */
async function startEvent(page: Page, lines: string[]): Promise<void> {
  const actions = lines.map((line) => {
    const [type, args = ""] = line.split(" ");
    return { type, args: args.split(",") };
  });
  await page.evaluate((actions) => {
    const { scene } = (window as unknown as { drawOrder: Checker }).drawOrder;
    // An event without conditions never starts.
    const conditions = [{ operator: "not" as const, type: "char_exists", args: ["nobody"] }];
    const event: EventDef = { id: -1, name: "draw-order", type: "init", conditions, actions };
    scene().buildDebugContext().addEvents([event]);
  }, actions);
}

/** The daycare with real keys: after a map change and a loaded save, and with her on the move. */
async function checkLive(browser: Browser): Promise<string[]> {
  const { page, assertNoErrors } = await openGame(browser);
  const faults: string[] = [];
  const add = (when: string, found: string[]) =>
    faults.push(...found.map((fault) => `${when}: ${fault}`));
  await openMap(page, "spyder_paper_town", 20, 13);
  await openMap(page, DAYCARE, 2, 7);
  await page.waitForFunction(
    (slug) => (window.A!.getState().npcs as { slug: string }[]).some((n) => n.slug === slug),
    PIPER,
  );
  add("after a map change", await watch(page, () => walkAroundPiper(page)));

  await holdArrow(page, "left", 2, 7);
  await page.evaluate(() => {
    const world = window.A!.getActiveScene() as unknown as { saveHere(slot: number): boolean };
    if (!world.saveHere(1)) {
      throw new Error("the game did not save");
    }
  });
  await page.reload();
  await page.waitForFunction(() => window.A?.ready);
  await page.waitForFunction(() => window.A!.getState().scene === "TitleScene");
  // The title screen looks at its keys once a frame.
  await page.keyboard.press("Enter", { delay: 100 });
  // Then the list of saves, on slot 1.
  await page.waitForFunction(
    () => (window.A!.getState().saveSlots as { ready: boolean } | undefined)?.ready,
  );
  await page.keyboard.press("Enter", { delay: 100 });
  await page.waitForFunction(() => window.A!.getState().scene === "OverworldScene");
  await page.evaluate(installChecker);
  const { mapKey, player } = (await getState(page)) as {
    mapKey: string;
    player: { tileX: number; tileY: number };
  };
  if (mapKey !== DAYCARE || player.tileX !== 2 || player.tileY !== 7) {
    throw new Error(`the save opened ${mapKey} at ${player.tileX},${player.tileY}`);
  }
  await page.waitForTimeout(500);
  add("after a loaded save", await watch(page, () => walkAroundPiper(page)));

  // Billie comes from above Granny Piper, around her and the player, to the tile below him.
  add(
    "while an NPC walks",
    await watch(page, async () => {
      await startEvent(page, ["create_npc spyder_billie,3,5", "pathfind spyder_billie,3,8"]);
      await page.waitForFunction(() =>
        (window.A!.getState().npcs as { slug: string; tileX: number; tileY: number }[]).some(
          (npc) => npc.slug === "spyder_billie" && npc.tileX === 3 && npc.tileY === 8,
        ),
      );
    }),
  );

  // From back to front: the map, bubbles, the tint, the full-screen picture, the text.
  await startEvent(page, [
    "set_bubble player,heart",
    `set_bubble ${PIPER},question`,
    "set_layer 102:51:0:128",
    "change_bg gradient_blue,spyder_tumble",
    "translated_dialog spyder_papertown_grannypiper9",
  ]);
  await page.waitForFunction(() => window.A!.events.some(({ type }) => type === "dialog_opened"));
  const layers = await page.evaluate(() => {
    const { scene } = (window as unknown as { drawOrder: Checker }).drawOrder;
    const { children } = scene();
    children.queueDepthSort();
    children.depthSort();
    return children.list.map((object) => {
      const { type, scrollFactorX } = object as GameObjects.Image;
      const key = (object as GameObjects.Image).texture?.key ?? "";
      if (key.startsWith("bubble-")) return "bubble";
      if (scrollFactorX !== 0) return "map";
      if (type === "Rectangle") return "tint";
      return key === "gradient_blue" || key === "spyder_tumble" ? "picture" : "text";
    });
  });
  const stack = layers.filter((layer, i) => layer !== layers[i - 1]).join(" < ");
  if (stack !== "map < bubble < tint < picture < text") add("on top of the map", [stack]);
  assertNoErrors();
  await page.close();
  return faults;
}

async function main(): Promise<void> {
  const named = process.argv.slice(2);
  const queue = named.length > 0 ? [...named] : copiedMaps();
  if (queue.length === 0) throw new Error("no maps to check");
  const browser = await launchBrowser();
  let faultCount = 0;
  const report = (name: string, detail: string, faults: string[]) => {
    faultCount += faults.length;
    console.log(`${faults.length === 0 ? "ok   " : "FAULT"} ${name} (${detail})`);
    for (const fault of faults.slice(0, 8)) console.log(`        ${fault}`);
    if (faults.length > 8) console.log(`        and ${faults.length - 8} more`);
  };
  try {
    const work = async () => {
      // The harness prints the errors of the game. They are not what this check is about.
      const { page } = await openGame(browser);
      for (let map = queue.shift(); map; map = queue.shift()) {
        const todo = placements(map);
        const file = path.join(ROOT, "public/assets/maps", `${map}.json`);
        const { width, height } = JSON.parse(fs.readFileSync(file, "utf-8")) as Record<
          string,
          number
        >;
        await openMap(page, map, Math.floor(width / 2), Math.floor(height / 2));
        await page.evaluate(() => {
          const { scene } = (window as unknown as { drawOrder: Checker }).drawOrder;
          scene().inCombat = true;
        });
        const { faults, looks } = await page.evaluate(checkMap, todo);
        report(map, `${todo.length} characters, ${looks} looks`, faults);
      }
    };
    await Promise.all(Array.from({ length: Math.min(PAGES, queue.length) }, work));
    if (named.length === 0) report("live", "real keys in the daycare", await checkLive(browser));
  } finally {
    await browser.close();
  }
  console.log(faultCount === 0 ? "No faults." : `${faultCount} faults.`);
  process.exitCode = faultCount === 0 ? 0 : 1;
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(2);
});
