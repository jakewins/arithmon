/**
 * Compare where the player can walk on a map with the upstream baseline.
 *
 *   npx tsx qa/walkability.ts baseline/map/<slug> [--live 24] [--from x,y] [--out dir]
 *
 * It expects the tiles in scripts/campaign/closed-tiles.yaml to be closed here, and the doors in src/game/world/water.ts.
 * A baseline with `swimming: yes` is checked with the surfboard in the bag, and the water open for each move.
 *
 * Exit code: 0 no differences, 1 differences, 2 the check did not run.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { Browser, Page } from "@playwright/test";
import { closedBoxes, tilesOf } from "../scripts/campaign/closedTiles";
import type { LongMove, NudgedMove, ProbedMoves } from "../src/game/moveProbe";
import { buildCollision } from "../src/game/world/collision";
import { isShutDoor } from "../src/game/world/water";
import {
  type DebugEvent,
  getEvents,
  getState,
  launchBrowser,
  openGame,
  setVariable,
  setupGame,
  teleport,
} from "./harness";
import {
  DIR_KEYS,
  diffWalkability,
  neighbor,
  withClosedTiles,
  type DirKey,
  type Move,
  type Tile,
  type WalkabilityBaseline,
  type WalkabilityDiff,
} from "./walkabilityDiff";

const LIVE_PAGES = 3;
/** Upstream's map for its developers (STORY-0263). A door to it must stay shut here. */
const LEFT_OUT_MAP = "spyder_test_map";
const ARROWS: Record<DirKey, string> = {
  u: "ArrowUp",
  d: "ArrowDown",
  l: "ArrowLeft",
  r: "ArrowRight",
};

interface OverworldState {
  scene: string;
  mapKey: string;
  blocking: boolean;
  player: { tileX: number; tileY: number; isMoving: boolean; pixelX: number; pixelY: number };
  npcs: { slug: string; tileX: number; tileY: number; wanders: boolean }[];
  session: { variables: Record<string, string>; inventory: { slug: string }[] };
}

/** `restsAt` is where the player comes to a stop. */
type LiveOutcome = { type: "moved"; restsAt: Tile } | { type: "stayed" } | { type: "event" };

interface LiveResult {
  text: string;
  outcome: "agrees" | "disagrees" | "not_checked";
}

async function overworldState(page: Page): Promise<OverworldState> {
  return (await getState(page)) as unknown as OverworldState;
}

type Door = WalkabilityBaseline["teleports"][number];

/** `reach.json`, which the baseline skill writes next to `walkability.json`. */
interface UpstreamReach {
  starts: Tile[];
  /** Doors that do not open in the state of the baseline. */
  closedDoors: Door[];
  /** Upstream key presses gave the same moves as the export. */
  isVerified: boolean;
  /** Steps that take the player on by more than one tile, such as a jump down a ledge, as text. */
  longSteps: string[];
}

function readReach(walkabilityFile: string): UpstreamReach {
  const file = path.join(path.dirname(walkabilityFile), "reach.json");
  if (!fs.existsSync(file))
    return { starts: [], closedDoors: [], isVerified: false, longSteps: [] };
  const reach = JSON.parse(fs.readFileSync(file, "utf-8")) as {
    starts: string[];
    inactive_teleports: Door[];
    verified?: {
      mismatches: unknown[];
      carried_further: { from: string; move: string; to: string }[];
    };
  };
  return {
    starts: reach.starts.map(toTile),
    closedDoors: reach.inactive_teleports,
    isVerified: reach.verified?.mismatches.length === 0,
    longSteps: (reach.verified?.carried_further ?? []).map(({ from, move, to }) =>
      longMoveText({ ...toTile(from), dir: move, toX: toTile(to).x, toY: toTile(to).y }),
    ),
  };
}

function toTile(text: string): Tile {
  if (!/^\d+,\d+$/.test(text)) throw new Error(`"${text}" is not a tile like 10,7`);
  const [x, y] = text.split(",").map(Number);
  return { x, y };
}

function readBaseline(target: string): { baseline: WalkabilityBaseline; file: string } {
  const file = target.endsWith(".json") ? target : path.join(target, "walkability.json");
  if (!fs.existsSync(file)) throw new Error(`there is no upstream export at ${file}`);
  const baseline = JSON.parse(fs.readFileSync(file, "utf-8")) as WalkabilityBaseline;
  const moves = Object.entries(baseline.moves ?? {});
  if (moves.length === 0) throw new Error(`${file} has no moves, so it can prove nothing`);
  const bad = moves.find(([key, dirs]) => !/^\d+,\d+$/.test(key) || !/^[udlr]+$/.test(dirs));
  if (bad) throw new Error(`${file} has a bad move: ${bad.join(" ")}`);
  for (const field of ["npcs", "teleports"] as const) {
    if (!Array.isArray(baseline[field])) throw new Error(`${file} has no "${field}" list`);
  }
  return { baseline: { ...baseline, map: mapName(baseline.map) }, file };
}

const mapName = (map: string) => path.basename(map, ".tmx");
const at = ({ x, y }: Tile) => `(${x},${y})`;
const moveText = (move: Move) => `${at(move)} ${move.dir}`;
const nudgedText = (move: NudgedMove) =>
  `${at(move)} ${move.dir[0]} in mid-step ${move.nudge}, ${move.frames} frames in`;
const longMoveText = ({ x, y, dir, toX, toY }: Omit<LongMove, "dir"> & { dir: string }) =>
  `(${x},${y}) ${dir[0]} goes to (${toX},${toY})`;

/** `tile`, or the tile inside if it is a door, which could take the player away at once. */
function besideDoor(baseline: WalkabilityBaseline, tile: Tile): Tile {
  const isDoor = baseline.teleports.some((door) => door.x === tile.x && door.y === tile.y);
  const [dir] = baseline.moves[`${tile.x},${tile.y}`] ?? [];
  return isDoor && dir ? neighbor(tile, dir as DirKey) : tile;
}

const isSwimming = ({ variables }: WalkabilityBaseline) => variables?.swimming === "yes";

/** Load the map with the same variables as the baseline, and no others. */
async function setupBaselineState(page: Page, baseline: WalkabilityBaseline, tile: Tile) {
  await setupGame(page, { map: baseline.map, tileX: tile.x, tileY: tile.y });
  const { variables } = (await overworldState(page)).session;
  // A character that walks into the way would look like a wall.
  await page.evaluate(() => window.A!.setSuppressWander(true));
  const unset = Object.fromEntries(Object.keys(variables).map((name) => [name, null]));
  await page.evaluate(() => window.A!.clearParty());
  await setupGame(page, {
    map: baseline.map,
    tileX: tile.x,
    tileY: tile.y,
    dantefirst: null,
    dantebin: null,
    firstfightend: null,
    items: isSwimming(baseline) ? [{ slug: "surfboard", count: 1 }] : [],
    variables: { ...unset, ...baseline.variables },
  });
  await page.waitForTimeout(500); // let the map's events create their NPCs
}

/** Wait until the player leaves the pixel of `start`, or an event takes over. */
async function waitForDeparture(
  page: Page,
  map: string,
  start: { pixelX: number; pixelY: number },
): Promise<"moving" | "stayed" | "event"> {
  return page.evaluate(
    async ({ map, start }) => {
      for (let frame = 0; frame < 30; frame++) {
        await new Promise(requestAnimationFrame);
        const { scene, mapKey, blocking, player } =
          window.A!.getState() as unknown as OverworldState;
        if (scene !== "OverworldScene" || mapKey !== map || blocking) return "event";
        if (player.pixelX !== start.pixelX || player.pixelY !== start.pixelY) return "moving";
      }
      return "stayed";
    },
    { map, start },
  );
}

/** Let the last step finish, or a ride on a belt of up to 20 tiles. An event can still take over at its end. */
async function waitForRest(page: Page, map: string): Promise<LiveOutcome> {
  const isAtRest = await page.evaluate(async (map) => {
    for (let frame = 0, still = 0; frame < 600; frame++) {
      await new Promise(requestAnimationFrame);
      const { scene, mapKey, blocking, player } = window.A!.getState() as unknown as OverworldState;
      if (scene !== "OverworldScene" || mapKey !== map || blocking) return false;
      still = player.isMoving ? 0 : still + 1;
      if (still === 3) return true;
    }
    throw new Error("the player does not stop");
  }, map);
  if (!isAtRest) return { type: "event" };
  const { pixelX, pixelY } = (await overworldState(page)).player;
  // From the picture, so that a stop between two tiles shows up as a fraction.
  return { type: "moved", restsAt: { x: (pixelX - 8) / 16, y: pixelY / 16 } };
}

/** Tap an arrow key for as long as it takes to start a step. */
async function tapArrow(page: Page, map: string, dir: DirKey): Promise<LiveOutcome> {
  const { player } = await overworldState(page);
  await page.keyboard.down(ARROWS[dir]);
  const departure = await waitForDeparture(page, map, player);
  await page.keyboard.up(ARROWS[dir]);
  return departure === "moving" ? waitForRest(page, map) : { type: departure };
}

async function placePlayer(page: Page, map: string, tile: Tile): Promise<void> {
  await page.keyboard.up("Shift"); // no-op key event, so that focus is on the page
  const { mapKey, blocking, scene } = await overworldState(page);
  if (scene !== "OverworldScene" || mapKey !== map || blocking) {
    await teleport(page, map, tile.x, tile.y);
  }
  await page.evaluate(({ x, y }) => window.A!.placePlayer(x, y), tile);
  await page.waitForTimeout(60);
  const { inventory } = (await overworldState(page)).session;
  if (!inventory.some(({ slug }) => slug === "surfboard")) return;
  // From the water onto land shuts the water. The baseline has it open.
  await setVariable(page, "swimming", "yes");
  await page.waitForTimeout(40);
}

async function checkMoveLive(
  page: Page,
  map: string,
  move: Move,
  probed: ProbedMoves,
): Promise<LiveResult> {
  await placePlayer(page, map, move);
  const expected = isOpen(probed, move);
  const end = expected ? restingTile(probed, move) : undefined;
  const inTheWay = [neighbor(move, move.dir), ...(end ? [end] : [])];
  const { npcs, player, blocking } = await overworldState(page);
  const text = `${moveText(move)}: computed ${expected ? "open" : "blocked"}`;
  if (npcs.some((npc) => inTheWay.some((t) => t.x === npc.tileX && t.y === npc.tileY))) {
    return { text: `${text}, an NPC stands there`, outcome: "not_checked" };
  }
  if (blocking || player.tileX !== move.x || player.tileY !== move.y) {
    return { text: `${text}, an event started on the tile`, outcome: "not_checked" };
  }
  const outcome = await tapArrow(page, map, move.dir);
  // An event that starts mid-step can come from the old tile or the new one.
  if (outcome.type === "event") {
    return { text: `${text}, an event took over`, outcome: "not_checked" };
  }
  if (outcome.type === "stayed") {
    return { text: `${text}, player stayed`, outcome: expected ? "disagrees" : "agrees" };
  }
  const agrees = end?.x === outcome.restsAt.x && end.y === outcome.restsAt.y;
  return {
    text: `${text}, player moved to ${at(outcome.restsAt)}`,
    outcome: agrees ? "agrees" : "disagrees",
  };
}

const isOpen = (probed: ProbedMoves, { x, y, dir }: Move): boolean =>
  probed.moves[`${x},${y}`]?.includes(dir) ?? false;

/** Where an open move takes the player, by the probe. */
function restingTile(probed: ProbedMoves, move: Move): Tile {
  const long = probed.longMoves.find(
    ({ x, y, dir }) => x === move.x && y === move.y && dir[0] === move.dir,
  );
  return long ? { x: long.toX, y: long.toY } : neighbor(move, move.dir);
}

/** Two moves, where the key of the second goes down in the middle of the first. */
interface Turn {
  first: Move;
  then: DirKey;
}

const turnText = ({ first, then }: Turn) => `${moveText(first)}, then ${then} in mid-step`;

/** The step of the first key must finish, and the second one must obey the same rule as always. */
async function checkTurnLive(
  page: Page,
  map: string,
  turn: Turn,
  probed: ProbedMoves,
): Promise<LiveResult> {
  const { first, then } = turn;
  await placePlayer(page, map, first);
  const middle = neighbor(first, first.dir);
  const second = { ...middle, dir: then };
  const end = isOpen(probed, second) ? restingTile(probed, second) : middle;
  const text = `${turnText(turn)}: computed ${at(end)}`;
  const { npcs, player } = await overworldState(page);
  const inTheWay = [middle, neighbor(middle, then), end];
  if (npcs.some((npc) => inTheWay.some((t) => t.x === npc.tileX && t.y === npc.tileY))) {
    return { text: `${text}, an NPC stands there`, outcome: "not_checked" };
  }
  await page.keyboard.down(ARROWS[first.dir]);
  const departure = await waitForDeparture(page, map, player);
  await page.keyboard.up(ARROWS[first.dir]);
  if (departure !== "moving") {
    return {
      text: `${text}, first step: ${departure}`,
      outcome: departure === "event" ? "not_checked" : "disagrees",
    };
  }
  await page.keyboard.down(ARROWS[then]);
  await page.evaluate(async (middle) => {
    let isTurned = false;
    for (let frame = 0; frame < 40; frame++) {
      await new Promise(requestAnimationFrame);
      const { player } = window.A!.getState() as unknown as OverworldState;
      const [dx, dy] = [player.pixelX - (middle.x * 16 + 8), player.pixelY - middle.y * 16];
      const isPast = [dx, dy].some((d) => d !== 0) && isTurned;
      isTurned ||= dx === 0 && dy === 0;
      if (isPast) return;
    }
  }, middle);
  await page.keyboard.up(ARROWS[then]);
  const outcome = await waitForRest(page, map);
  if (outcome.type !== "moved") {
    return { text: `${text}, an event took over`, outcome: "not_checked" };
  }
  const { restsAt } = outcome;
  if ((await overworldState(page)).session.variables.swimming === "no") {
    return {
      text: `${text}, the player came ashore, which shuts the water`,
      outcome: "not_checked",
    };
  }
  return {
    text: `${text}, player stops at ${at(restsAt)}`,
    outcome: restsAt.x === end.x && restsAt.y === end.y ? "agrees" : "disagrees",
  };
}

const hasMoveOnto = (moves: Record<string, string>, tile: Tile) =>
  Object.entries(moves).some(([key, dirs]) => {
    return [...dirs].some((dir) => {
      const to = neighbor(toTile(key), dir as DirKey);
      return to.x === tile.x && to.y === tile.y;
    });
  });

/** The tile that the player had walked to when a door took them away. Undefined without a step. */
function doorOfTeleport(events: DebugEvent[]): Tile | undefined {
  const teleportAt = events.findIndex(({ type }) => type === "teleport");
  const step = events
    .slice(0, Math.max(teleportAt, 0))
    .findLast(({ type }) => type === "player_moved");
  return step && { x: Number(step.data.toX), y: Number(step.data.toY) };
}

/** Walk into a teleport from each open side until it fires. A closed one must not fire. */
async function checkDoorLive(
  page: Page,
  baseline: WalkabilityBaseline,
  door: Door,
  probed: ProbedMoves,
  isOpenUpstream: boolean,
): Promise<LiveResult> {
  const text = `${isOpenUpstream ? "door" : "closed door"} ${at(door)} to ${mapName(door.to_map)} (${door.to_x},${door.to_y})`;
  const pushes: Move[] = DIR_KEYS.flatMap((dir) => {
    const from = { x: 2 * door.x - neighbor(door, dir).x, y: 2 * door.y - neighbor(door, dir).y };
    return probed.moves[`${from.x},${from.y}`]?.includes(dir) ? [{ ...from, dir }] : [];
  });
  if (pushes.length === 0) {
    return hasMoveOnto(baseline.moves, door)
      ? { text: `${text}: no open move leads onto it`, outcome: "disagrees" }
      : { text: `${text}: no move leads onto it, here or upstream`, outcome: "not_checked" };
  }
  // A door on the map edge fires when the player on its tile pushes outward.
  for (const dir of DIR_KEYS) pushes.push({ x: door.x, y: door.y, dir });
  let elsewhere = "";
  for (const push of pushes) {
    await teleport(page, baseline.map, push.x, push.y);
    await placePlayer(page, baseline.map, push);
    await page.evaluate(() => window.A!.clearEvents());
    await page.keyboard.down(ARROWS[push.dir]);
    const arrived = await page
      .waitForFunction(
        (map) => {
          const { scene, mapKey } = window.A!.getState();
          if (scene !== "OverworldScene" || mapKey === map) return false;
          // The new map first loads its pictures. It reports the player after that.
          return window.A!.events.some((e) => e.type === "player_moved" && e.data.fromX === -1);
        },
        baseline.map,
        { timeout: 1500 },
      )
      .then(() => true)
      .catch(() => false);
    await page.keyboard.up(ARROWS[push.dir]);
    if (!arrived) continue;
    // The held key can move the player on, so take the first tile that the new map reported.
    const { mapKey } = await overworldState(page);
    const events = await getEvents(page);
    const first = events.find(({ type, data }) => type === "player_moved" && data.fromX === -1);
    const arrival = { x: Number(first?.data.toX), y: Number(first?.data.toY) };
    const result = `from ${moveText(push)} the player gets to ${mapKey} ${at(arrival)}`;
    const usedDoor = doorOfTeleport(events) ?? push;
    if (usedDoor.x !== door.x || usedDoor.y !== door.y) {
      // This door needs another direction: the held key led over it to a door further on.
      elsewhere = `, but ${result} through ${at(usedDoor)}`;
      continue;
    }
    if (!isOpenUpstream) {
      return { text: `${text}: opened from ${moveText(push)}`, outcome: "disagrees" };
    }
    const isRight =
      mapKey === mapName(door.to_map) && arrival.x === door.to_x && arrival.y === door.to_y;
    return { text: `${text}: ${result}`, outcome: isRight ? "agrees" : "disagrees" };
  }
  return {
    text: `${text}: did not fire from ${pushes.length} pushes${elsewhere}`,
    outcome: isOpenUpstream ? "disagrees" : "agrees",
  };
}

/** Up to `count` items, evenly spaced. */
function spread<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  return Array.from({ length: count }, (_, i) => items[Math.floor((i * items.length) / count)]);
}

/** Half from the differing moves, then blocked moves, then moves that are open one way only. */
function sampleMoves(
  doors: Tile[],
  diff: WalkabilityDiff,
  probed: ProbedMoves,
  count: number,
): Move[] {
  // The player does not stay on a door.
  const isDoor = (tile: Tile) => doors.some((door) => door.x === tile.x && door.y === tile.y);
  const standing = diff.tilesInPlay.filter((tile) => !isDoor(tile));
  const all = standing.flatMap((tile) => DIR_KEYS.map((dir) => ({ ...tile, dir })));
  const back: Record<DirKey, DirKey> = { u: "d", d: "u", l: "r", r: "l" };
  const oneWay = all.filter(
    (move) =>
      isOpen(probed, move) !== isOpen(probed, { ...neighbor(move, move.dir), dir: back[move.dir] }),
  );
  const picked = new Map(
    [
      ...spread(
        [...diff.missing, ...diff.extra].filter((move) => !isDoor(move)),
        Math.ceil(count / 2),
      ),
      ...spread(
        all.filter((move) => !isOpen(probed, move)),
        Math.ceil(count / 4),
      ),
      ...spread(oneWay, Math.ceil(count / 4)),
      ...spread(all, count),
    ].map((move) => [moveText(move), move]),
  );
  return [...picked.values()].slice(0, count);
}

/** Half of them end at a blocked move, as far as there are any. */
function sampleTurns(
  doors: Tile[],
  diff: WalkabilityDiff,
  probed: ProbedMoves,
  count: number,
): Turn[] {
  const isDoor = (tile: Tile) => doors.some((door) => door.x === tile.x && door.y === tile.y);
  const turns = diff.tilesInPlay
    .filter((tile) => !isDoor(tile))
    .flatMap((tile) => DIR_KEYS.map((dir) => ({ ...tile, dir })))
    .filter((first) => isOpen(probed, first) && !isDoor(neighbor(first, first.dir)))
    .filter((first) => {
      const [rest, next] = [restingTile(probed, first), neighbor(first, first.dir)];
      return rest.x === next.x && rest.y === next.y;
    })
    .flatMap((first) => DIR_KEYS.filter((d) => d !== first.dir).map((then) => ({ first, then })));
  const endsOpen = ({ first, then }: Turn) =>
    isOpen(probed, { ...neighbor(first, first.dir), dir: then });
  return [
    ...spread(
      turns.filter((turn) => !endsOpen(turn)),
      Math.ceil(count / 2),
    ),
    ...spread(turns.filter(endsOpen), Math.floor(count / 2)),
  ];
}

async function runLive(
  browser: Browser,
  firstPage: Page,
  baseline: WalkabilityBaseline,
  diff: WalkabilityDiff,
  probed: ProbedMoves,
  closedDoors: Door[],
  count: number,
): Promise<LiveResult[]> {
  const doors = [...baseline.teleports, ...closedDoors];
  const inPlay = new Set(diff.tilesInPlay.map(at));
  const longMoves = probed.longMoves
    .filter((move) => inPlay.has(at(move)))
    .map(({ x, y, dir }) => ({ x, y, dir: dir[0] as DirKey }));
  const differingTurns = [...diff.leaks, ...diff.snags].map(({ x, y, dir, nudge }): Turn => {
    const { x: nextX, y: nextY } = neighbor({ x, y }, nudge[0] as DirKey);
    const first = { x: 2 * x - nextX, y: 2 * y - nextY, dir: nudge[0] as DirKey };
    return { first, then: dir[0] as DirKey };
  });
  const mapFile = path.join("public", "assets", "maps", `${baseline.map}.json`);
  const collision = buildCollision(JSON.parse(fs.readFileSync(mapFile, "utf-8")));
  const isLeftOut = (door: Door) =>
    mapName(door.to_map) === LEFT_OUT_MAP ||
    isShutDoor(collision, door, baseline.map, mapName(door.to_map));
  const jobs: ((page: Page) => Promise<LiveResult>)[] = [
    ...baseline.teleports.map(
      (door) => (page: Page) => checkDoorLive(page, baseline, door, probed, !isLeftOut(door)),
    ),
    ...closedDoors.map(
      (door) => (page: Page) => checkDoorLive(page, baseline, door, probed, false),
    ),
    ...[...spread(longMoves, count), ...sampleMoves(doors, diff, probed, count)].map(
      (move) => (page: Page) => checkMoveLive(page, baseline.map, move, probed),
    ),
    ...[...spread(differingTurns, count), ...sampleTurns(doors, diff, probed, count)].map(
      (turn) => (page: Page) => checkTurnLive(page, baseline.map, turn, probed),
    ),
  ];
  const results: LiveResult[] = [];
  const work = async (page: Page) => {
    await setupBaselineState(page, baseline, besideDoor(baseline, diff.tilesInPlay[0]));
    await page.evaluate(() => window.A!.setSuppressEncounters(true));
    for (let job = jobs.shift(); job; job = jobs.shift()) results.push(await job(page));
  };
  const others = Array.from({ length: LIVE_PAGES - 1 }, async () => {
    const { page } = await openGame(browser);
    await work(page);
  });
  await Promise.all([work(firstPage), ...others]);
  return results;
}

/** Draw the map from its Tiled file, with the differences on top. */
async function drawOverlay(
  page: Page,
  baseline: WalkabilityBaseline,
  diff: WalkabilityDiff,
  file: string,
): Promise<void> {
  const dataUrl = await page.evaluate(
    async ({ map, diff, doors }) => {
      const T = 32;
      const PAD = 24;
      const tiled = await (await fetch(`assets/maps/${map}.json`)).json();
      const canvas = document.createElement("canvas");
      canvas.width = tiled.width * T + PAD;
      canvas.height = tiled.height * T + PAD * 2;
      const g = canvas.getContext("2d")!;
      g.imageSmoothingEnabled = false;
      g.fillStyle = "#000";
      g.fillRect(0, 0, canvas.width, canvas.height);
      const sheets = await Promise.all(
        tiled.tilesets.map(async (set: { image: string; firstgid: number; columns: number }) => {
          const image = new Image();
          image.src = `assets/maps/${set.image.split("/").pop()}`;
          await image.decode();
          return { ...set, image };
        }),
      );
      for (const layer of tiled.layers) {
        if (layer.type !== "tilelayer") continue;
        layer.data.forEach((raw: number, i: number) => {
          const gid = raw & 0x1fffffff; // drop the flip flags
          const set = sheets.filter((s) => s.firstgid <= gid).pop();
          if (gid === 0 || !set) return;
          const id = gid - set.firstgid;
          const sx = (id % set.columns) * 16;
          const sy = Math.floor(id / set.columns) * 16;
          const x = PAD + (i % tiled.width) * T;
          const y = PAD + Math.floor(i / tiled.width) * T;
          g.drawImage(set.image, sx, sy, 16, 16, x, y, T, T);
        });
      }
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(PAD, PAD, tiled.width * T, tiled.height * T);
      g.font = "11px sans-serif";
      g.textAlign = "center";
      g.fillStyle = "#fff";
      for (let x = 0; x < tiled.width; x++) g.fillText(String(x), PAD + (x + 0.5) * T, 16);
      for (let y = 0; y < tiled.height; y++) g.fillText(String(y), 12, PAD + (y + 0.6) * T);

      const box = (x: number, y: number, color: string, fill: boolean) => {
        g.strokeStyle = g.fillStyle = color;
        g.lineWidth = 3;
        if (fill) g.fillRect(PAD + x * T + 4, PAD + y * T + 4, T - 8, T - 8);
        else g.strokeRect(PAD + x * T + 2, PAD + y * T + 2, T - 4, T - 4);
      };
      const arrow = (x: number, y: number, dir: string, color: string) => {
        const angle = { r: 0, d: Math.PI / 2, l: Math.PI, u: -Math.PI / 2 }[dir]!;
        g.save();
        g.translate(PAD + (x + 0.5) * T, PAD + (y + 0.5) * T);
        g.rotate(angle);
        g.fillStyle = color;
        g.strokeStyle = "#000";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(T / 2 + 3, 0);
        g.lineTo(5, -7);
        g.lineTo(5, 7);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      };
      for (const { x, y } of doors) box(x, y, "#fff", false);
      for (const { x, y } of diff.traps) box(x, y, "#c0f", true);
      for (const { x, y } of diff.lost) box(x, y, "#ff0", false);
      for (const { x, y, dir } of diff.leaks) arrow(x, y, dir[0], "#f90");
      for (const { x, y, dir } of diff.extra) arrow(x, y, dir, "#f33");
      for (const { x, y, dir } of diff.missing) arrow(x, y, dir, "#3cf");

      g.textAlign = "left";
      let x = PAD;
      for (const [label, color] of [
        ["we allow, upstream blocks", "#f33"],
        ["the same, in mid-step", "#f90"],
        ["we block, upstream allows", "#3cf"],
        ["trap", "#c0f"],
        ["target out of reach", "#ff0"],
        ["door", "#fff"],
      ]) {
        g.fillStyle = color;
        g.fillText(label, x, canvas.height - 8);
        x += g.measureText(label).width + 14;
      }
      return canvas.toDataURL("image/png");
    },
    { map: baseline.map, diff, doors: baseline.teleports },
  );
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
}

function printList(title: string, items: string[], count = items.length): void {
  console.log(`\n### ${title}: ${count}`);
  for (const item of items) console.log(`- ${item}`);
}

/** One line for each map row, as "(3,0) dlr, (4,0) dlr". */
function moveRows(moves: Move[]): string[] {
  const tiles = new Map<string, Move[]>();
  for (const move of moves) tiles.set(at(move), [...(tiles.get(at(move)) ?? []), move]);
  const rows = new Map<number, string[]>();
  for (const [tile, [first, ...rest]] of tiles) {
    const dirs = [first, ...rest].map((move) => move.dir).join("");
    rows.set(first.y, [...(rows.get(first.y) ?? []), `${tile} ${dirs}`]);
  }
  return [...rows.values()].map((row) => row.join(", "));
}

function printDiff(diff: WalkabilityDiff): void {
  printList("We allow, upstream blocks", moveRows(diff.extra), diff.extra.length);
  printList("We allow in mid-step, upstream blocks", diff.leaks.map(nudgedText));
  printList("We block in mid-step only", diff.snags.map(nudgedText));
  printList("We block, upstream allows", moveRows(diff.missing), diff.missing.length);
  printList("Traps", diff.traps.map(at));
  printList(
    "Doors and NPCs out of reach",
    diff.lost.map((t) => `${t.name} ${at(t)}, from ${t.lostFrom} tiles where upstream gets there`),
  );
  printList(
    "NPC differences",
    diff.npcs.map(
      ({ slug, upstream, ours }) =>
        `${slug}: upstream ${upstream ? at(upstream) : "absent"}, here ${ours ? at(ours) : "absent"}`,
    ),
  );
  console.log(`\nNot failures: ${diff.outOfReach} differing moves are on tiles no player gets to.`);
}

async function main(): Promise<number> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      live: { type: "string", default: "0" },
      from: { type: "string", multiple: true, default: [] },
      out: { type: "string" },
    },
  });
  if (positionals.length !== 1) throw new Error("give one baseline directory");
  const liveCount = Number(values.live);
  if (!Number.isInteger(liveCount) || liveCount < 0) throw new Error("--live needs a count");
  const { baseline: upstream, file } = readBaseline(positionals[0]);
  const closed = closedBoxes(upstream.map).flatMap(tilesOf);
  const baseline = withClosedTiles(upstream, closed);
  const reach = readReach(file);
  const starts = [...values.from.map(toTile), ...reach.starts];
  const outDir = values.out ?? path.join("qa", "screenshots", "walkability", baseline.map);

  const browser = await launchBrowser();
  try {
    const { page, assertNoErrors } = await openGame(browser);
    const start = starts[0] ?? toTile(Object.keys(baseline.moves)[0]);
    await setupBaselineState(page, baseline, besideDoor(baseline, start));
    const state = await overworldState(page);
    if (state.mapKey !== baseline.map) throw new Error(`the game went to ${state.mapKey}`);
    const startedAt = Date.now();
    const probed = await page.evaluate(() => window.A!.probeMoves());
    const slow = await page.evaluate(() => window.A!.probeMoves(30));
    const probeMs = Date.now() - startedAt;
    const npcs = state.npcs.map((npc) => ({ slug: npc.slug, x: npc.tileX, y: npc.tileY }));
    // Where a character that wanders was during the export is chance. That it exists is not.
    const wanderers = new Set(state.npcs.filter((npc) => npc.wanders).map((npc) => npc.slug));
    for (const npc of npcs) {
      const upstream = baseline.npcs.find(({ slug }) => slug === npc.slug);
      if (upstream && wanderers.has(npc.slug)) Object.assign(npc, { x: upstream.x, y: upstream.y });
    }
    const diff = diffWalkability(baseline, probed, npcs, starts);
    const slowDiff = diffWalkability(baseline, slow, npcs, starts);

    console.log(`## Walkability of ${baseline.map}`);
    console.log(
      `\nBaseline: ${file}. Probed ${probed.width * probed.height} tiles in ${probeMs} ms.`,
    );
    console.log(`Tiles in play: ${diff.tilesInPlay.length}.`);
    if (closed.length > 0)
      console.log(`Closed here on purpose, ${closed.length} tiles: ${closed.map(at).join(" ")}`);
    printDiff(diff);
    printList("Characters that wander, place not compared", [...wanderers]);
    const known = new Set([...diff.extra, ...diff.missing].map(moveText));
    const slowOnly = [...slowDiff.extra, ...slowDiff.missing]
      .map(moveText)
      .filter((text) => !known.has(text));
    printList("Differs only at 30 fps", slowOnly);
    const inPlay = new Set(diff.tilesInPlay.map(at));
    const ourLongSteps = probed.longMoves
      .filter((move) => inPlay.has(at(move)))
      .map((move) => longMoveText(move));
    const differingLongSteps = [
      ...ourLongSteps
        .filter((text) => !reach.longSteps.includes(text))
        .map((text) => `only here: ${text}`),
      ...reach.longSteps
        .filter((text) => !ourLongSteps.includes(text))
        .map((text) => `only upstream: ${text}`),
    ];
    printList(`Long steps that differ, of ${reach.longSteps.length} upstream`, differingLongSteps);
    const offCenter = [...probed.offCenter, ...slow.offCenter]
      .filter((move) => inPlay.has(at(move)))
      .map((move) => `${at(move)} ${move.dir}`);
    printList("The player stops between tiles", offCenter);
    const overlay = path.join(outDir, "overlay.png");
    await drawOverlay(page, baseline, diff, overlay);
    console.log(`\nOverlay: ${overlay}`);

    let live: LiveResult[] = [];
    if (liveCount > 0) {
      const liveAt = Date.now();
      live = await runLive(browser, page, baseline, diff, probed, reach.closedDoors, liveCount);
      const count = (outcome: LiveResult["outcome"]) =>
        live.filter((result) => result.outcome === outcome).length;
      console.log(
        `\n### Live keys: ${count("agrees")} agree, ${count("disagrees")} disagree, ` +
          `${count("not_checked")} not checked (${Date.now() - liveAt} ms)`,
      );
      for (const { text, outcome } of live) console.log(`- ${outcome}: ${text}`);
    } else {
      console.log("\nLive keys: not checked. Pass --live 24 to check doors and sample moves.");
    }
    assertNoErrors();

    const failures =
      diff.extra.length +
      diff.leaks.length +
      diff.snags.length +
      diff.missing.length +
      diff.traps.length +
      diff.lost.length +
      diff.npcs.length +
      slowOnly.length +
      slowDiff.leaks.length +
      slowDiff.snags.length +
      differingLongSteps.length +
      offCenter.length +
      live.filter((result) => result.outcome === "disagrees").length;
    console.log(`\nResult: ${failures === 0 ? "no differences" : `${failures} differences`}`);
    if (failures > 0) return 1;
    if (reach.isVerified) return 0;
    console.log("NOT CHECKED: the upstream export is not verified. Make it again with --verify.");
    return 2;
  } finally {
    await browser.close();
  }
}

main()
  .then((code) => process.exit(code))
  .catch((err: unknown) => {
    console.error("NOT CHECKED:", err);
    process.exit(2);
  });
