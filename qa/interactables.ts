/**
 * QA: walks up to each sign, object, item and character of a map with real keys, presses the button,
 * and compares what the game says or opens with upstream.
 *
 *   npx tsx qa/interactables.ts <map> [--swimming] [--part 1/3] [--only text] [--out dir]
 *
 * It finds them in upstream's events, so one that is missing here fails too. Each is tried from every
 * side that upstream allows, in the story state that its event asks for. A key goes down and repeats
 * as on a real keyboard. `--part` does a share of a big map, `--only` the events with this in their name.
 * `--swimming` puts the surfboard in the bag and opens the water.
 *
 * It also lists tiles that look like a sign of another map but have no event upstream.
 *
 * `works` stands for the texts up to the first question, battle or screen. What an answer does is not tried.
 * Exit code: 0 nothing failed, 1 something failed, 2 the check did not run.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { buildCollision, type Collision } from "../src/game/world/collision";
import { landingTile } from "../src/game/world/walker";
import { assertOwnModules, launchBrowser, openGame, type Direction } from "./harness";
import {
  drawnWithoutEvent,
  interactablesOf,
  type Interactable,
  type Side,
  type StoryState,
} from "./interactablesOf";

const ARROWS: Record<Direction, string> = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
};
/** Windows and macOS begin to repeat a held key after about this time, in milliseconds. */
const REPEAT_AFTER = 300;
const REPEAT_EVERY = 33;
/** Games side by side in one browser. */
const PAGES = 3;

function readCollision(map: string): Collision {
  const file = path.join(__dirname, "../public/assets/maps", `${map}.json`);
  return buildCollision(JSON.parse(fs.readFileSync(file, "utf8")));
}

interface Result {
  outcome: "works" | "FAILS" | "not checked";
  detail: string;
}

interface Seen {
  /** What was shown since the last reset, in order. */
  texts: string[];
  mapKey?: string;
  scene: string;
  blocking: boolean;
  at: string;
  facing?: Direction;
  isMoving: boolean;
  pixel: { x: number; y: number };
  npcs: { slug: string; tileX: number; tileY: number }[];
}

/** Hold a key as a hand does, with the repeats that the keyboard adds, until `isEnough`. */
async function hold(
  page: Page,
  key: string,
  ms: number,
  isEnough: () => Promise<boolean> = async () => false,
): Promise<void> {
  const start = Date.now();
  await page.keyboard.down(key);
  while (Date.now() - start < ms && !(await isEnough())) {
    await page.waitForTimeout(REPEAT_EVERY);
    if (Date.now() - start > REPEAT_AFTER) await page.keyboard.down(key);
  }
  await page.keyboard.up(key);
}

async function look(page: Page): Promise<Seen> {
  return page.evaluate(() => {
    const state = window.A!.getState() as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    return {
      texts: window
        .A!.events.filter(({ type }) => type === "dialog_opened")
        .map(({ data }) => String(data.text)),
      mapKey: state.mapKey,
      scene: state.scene,
      blocking: state.blocking === true,
      at: `${state.player?.tileX},${state.player?.tileY}`,
      facing: state.player?.facing,
      isMoving: state.player?.isMoving === true,
      pixel: { x: state.player?.pixelX, y: state.player?.pixelY },
      npcs: state.npcs ?? [],
    };
  });
}

async function until(page: Page, ms: number, isTrue: (seen: Seen) => boolean): Promise<Seen> {
  const start = Date.now();
  for (;;) {
    const seen = await look(page);
    if (isTrue(seen) || Date.now() - start > ms) return seen;
    await page.waitForTimeout(40);
  }
}

/** A new story on this map in the state, with nothing left of the try before. */
async function enter(page: Page, map: string, state: StoryState, at: { x: number; y: number }) {
  await page.evaluate(
    async ({ map, state, at }) => {
      const { session } = await import("/src/game/session.ts" as string);
      const { player } = session;
      for (const name of Object.keys(player.gameVariables.toRecord())) {
        player.gameVariables.remove(name);
      }
      player.monsters.length = 0;
      player.inventory.clear();
      session.battleResults = state.won.map((opponent) => ({
        opponent,
        outcome: "won",
        location: map,
        turns: 1,
        timestamp: 1,
      }));
      await window.A!.setupGame({
        map,
        tileX: at.x,
        tileY: at.y,
        variables: state.variables,
        monsters: state.monsters.map((slug) => ({ slug, level: 30 })),
        items: state.items.map((slug) => ({ slug, count: 1 })),
        money: state.money,
      });
      window.A!.setSuppressEncounters?.(true);
      window.A!.setSuppressWander?.(true);
      window.A!.clearEvents();
    },
    { map, state, at },
  );
}

function matches(text: string, expected: string): boolean {
  const tidy = (s: string) =>
    s
      .replace(/(\\n|\s)+/g, " ")
      .replace(/\\"/g, '"')
      .trim();
  const parts = tidy(expected)
    .split(/\$\{\{.*?\}\}/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${parts.join(".*")}$`).test(tidy(text));
}

const fails = (detail: string): Result => ({ outcome: "FAILS", detail });
const short = (text: string) => JSON.stringify(text.replace(/\s+/g, " ").slice(0, 90));

/** Two events hold at once, upstream too. Only sees that no other text comes, and that it ends. */
async function readBoth(
  page: Page,
  { expected, alsoAnswer }: Pick<Interactable, "expected" | "alsoAnswer">,
): Promise<Result> {
  const all = [expected, ...alsoAnswer.map((other) => other.expected)];
  const detail = `together with ${alsoAnswer.map(({ name }) => name).join(", ")}, as upstream`;
  for (let press = 0; press < 60; press++) {
    const seen = await look(page);
    const strange = seen.texts.find(
      (said) => !all.some((e) => e.texts.some((t) => matches(said, t))),
    );
    if (strange) return fails(`says ${short(strange)}, ${detail}`);
    const isAsking = all.some(({ after, texts }) => after && seen.texts.length >= texts.length);
    if (!seen.blocking || seen.scene !== "OverworldScene" || isAsking) {
      const isSaid = expected.texts.every((t) => seen.texts.some((said) => matches(said, t)));
      return isSaid || isAsking
        ? { outcome: "works", detail }
        : fails(`leaves out a text, ${detail}`);
    }
    await hold(page, "Space", 60);
    await page.waitForTimeout(250);
  }
  return fails(`never ends, ${detail}`);
}

/** Turn the pages, and see that each text is right and the player is free at the end. */
async function readOn(page: Page, { state, expected, alsoAnswer }: Interactable): Promise<Result> {
  const { texts, after } = expected;
  if (alsoAnswer.length > 0) return readBoth(page, { expected, alsoAnswer });
  let quiet = 0;
  for (let press = 0; press < 60 && quiet < 3; press++) {
    const seen = await look(page);
    const wrong = seen.texts.findIndex((text, i) => i < texts.length && !matches(text, texts[i]));
    if (wrong >= 0) {
      return fails(`says ${short(seen.texts[wrong])}, not ${short(texts[wrong])}`);
    }
    // What comes after the first question or battle depends on the player.
    if (after && seen.texts.length >= texts.length) {
      const opened = after === "screen" ? seen.scene !== "OverworldScene" : true;
      if (opened) return { outcome: "works", detail: `then a ${after}` };
    }
    if (seen.scene !== "OverworldScene") return fails(`opens ${seen.scene}`);
    quiet = seen.blocking ? 0 : quiet + 1;
    if (seen.blocking) await hold(page, "Space", 60);
    await page.waitForTimeout(120);
  }
  const { texts: said, blocking } = await look(page);
  if (blocking) return fails(`never ends, after ${short(said[said.length - 1] ?? "")}`);
  if (said.length < texts.length) return fails(`leaves out ${short(texts[said.length])}`);
  if (after) return fails(`no ${after} opens`);
  if (said.length > texts.length) return fails(`also says ${short(said[texts.length])}`);
  const got = await itemsGot(page, state.items);
  const isRight = [...Object.keys(got), ...Object.keys(expected.items)].every(
    (slug) => got[slug] === expected.items[slug],
  );
  if (!isRight) {
    return fails(`gives ${JSON.stringify(got)}, not ${JSON.stringify(expected.items)}`);
  }
  return { outcome: "works", detail: "" };
}

/** What changed in the bag since `enter`, which put one of each of `before` in it. */
async function itemsGot(page: Page, before: string[]): Promise<Record<string, number>> {
  const now = await page.evaluate(async () => {
    const { session } = await import("/src/game/session.ts" as string);
    return Object.fromEntries(session.player.inventory) as Record<string, number>;
  });
  for (const slug of before) now[slug] = (now[slug] ?? 0) - 1;
  return Object.fromEntries(Object.entries(now).filter(([, count]) => count !== 0));
}

async function trySide(
  page: Page,
  map: string,
  thing: Interactable,
  side: Side,
  isFirst: boolean,
): Promise<Result> {
  const { state, target, expected, alsoAnswer } = thing;
  if (side.isBusy) return { outcome: "not checked", detail: "a door or a scene is on that tile" };
  const stand = `${side.stand.x},${side.stand.y}`;
  await enter(page, map, state, side.from);
  const { slug } = target;
  const standsThere = ({ npcs }: Seen) =>
    !slug || npcs.some((n) => n.slug === slug && `${n.tileX},${n.tileY}` === side.target);
  const before = await until(page, 1500, (s) => standsThere(s) && !s.blocking && !s.isMoving);
  if (!standsThere(before)) return fails(`${slug} is not at ${side.target}`);
  const inTheWay = before.npcs.find((n) => `${n.tileX},${n.tileY}` === stand);
  if (inTheWay) return { outcome: "not checked", detail: `${inTheWay.slug} stands there` };
  if (before.blocking || before.texts.length > 0) {
    return { outcome: "not checked", detail: "a scene starts on arrival" };
  }

  // Up again a quarter into the step, or the player walks on into the next tile. A shorter tap only turns.
  const isThere = async () => {
    const { x, y } = (await look(page)).pixel;
    return Math.abs(x - before.pixel.x) + Math.abs(y - before.pixel.y) >= 4;
  };
  if (before.at !== stand) await hold(page, ARROWS[side.walk], 1200, isThere);
  const landing = landingTile(readCollision(map), side.stand, side.walk);
  if (`${landing.x},${landing.y}` !== stand) {
    const { at } = await until(page, 5000, (s) => s.at !== before.at && !s.isMoving);
    if (at !== stand) {
      return { outcome: "not checked", detail: `nobody can stand there, a belt leads to ${at}` };
    }
  }
  await until(page, 800, (s) => s.at === stand && !s.isMoving);
  // One more push: into a sign or a person, it only turns the player.
  if (side.isBlocked) {
    const start = Date.now();
    const isTurned = async () => (await look(page)).facing === side.facing;
    await hold(page, ARROWS[side.facing], 1500, async () => Date.now() - start > 250 && isTurned());
  }
  await page.waitForTimeout(250);
  const arrived = await look(page);
  if (arrived.texts.length === 0) {
    if (arrived.mapKey !== map) return fails(`the player is sent to ${arrived.mapKey}`);
    if (arrived.at !== stand) return fails(`the player stops on ${arrived.at}, not ${stand}`);
    if (arrived.blocking) return { outcome: "not checked", detail: "a scene starts first" };
  }

  // Longer than the wait for the first repeat, so a repeat that counts as a press shows here.
  await hold(page, "Space", REPEAT_AFTER + 150);
  // A lift asks for the floor without a text.
  const asksAtOnce = expected.texts.length === 0 && expected.after !== undefined;
  const isAnswer = (s: Seen) =>
    s.texts.length > 0 || s.scene !== "OverworldScene" || (asksAtOnce && s.blocking);
  let answer = await until(page, 1200, isAnswer);
  // A walk or a dark screen can come before the text.
  if (!isAnswer(answer) && answer.blocking) answer = await until(page, 8000, isAnswer);
  if (!isAnswer(answer)) {
    return fails(`does nothing (the player looks ${answer.facing})`);
  }
  if (isFirst) return readOn(page, thing);
  const [first] = expected.texts;
  const firsts = [first, ...alsoAnswer.map((other) => other.expected.texts[0])];
  if (first && !firsts.some((text) => text && matches(answer.texts[0] ?? "", text))) {
    return fails(`says ${short(answer.texts[0] ?? "")}, not ${short(first)}`);
  }
  return { outcome: "works", detail: "" };
}

/** Where the character is in this state decides the sides, so look before each first try. */
async function sidesOf(page: Page, map: string, thing: Interactable): Promise<Side[] | string> {
  const { target } = thing;
  if (!target.slug) return target.sidesAt();
  await enter(page, map, thing.state, target.lookFrom);
  const seen = await until(page, 1500, (s) => s.npcs.some((n) => n.slug === target.slug));
  const npc = seen.npcs.find((n) => n.slug === target.slug);
  if (!npc) return `${target.slug} is not on the map`;
  const others = seen.npcs.map((n) => `${n.tileX},${n.tileY}`);
  return target.sidesAt({ x: npc.tileX, y: npc.tileY }, others);
}

/** Tries all sides. The first is read to the end, the others only up to the first text. */
async function tryThing(
  page: Page,
  map: string,
  thing: Interactable,
  out: string,
): Promise<(Result & { from?: string })[]> {
  if (thing.problem) return [{ outcome: "not checked", detail: thing.problem }];
  const sides = await sidesOf(page, map, thing);
  if (typeof sides === "string") return [fails(sides)];
  if (sides.length === 0) return [{ outcome: "not checked", detail: "no side to stand on" }];
  const results: (Result & { from: string })[] = [];
  for (const side of sides) {
    const isFirst = !results.some(({ outcome }) => outcome === "works");
    const tryIt = () =>
      trySide(page, map, thing, side, isFirst).catch((error: Error) =>
        fails(`error: ${error.message.split("\n")[0]}`),
      );
    let result = await tryIt();
    if (result.outcome === "FAILS") {
      const again = await tryIt();
      if (again.outcome === "works") {
        result = { ...again, detail: `only at the second try, before: ${result.detail}` };
      }
    }
    if (result.outcome === "FAILS" && thing.changed) {
      result = { outcome: "not checked", detail: `${result.detail}. On purpose: ${thing.changed}` };
    }
    if (result.outcome === "FAILS") {
      const file = `${map}-${thing.name}-${side.facing}`.replace(/[^\w-]+/g, "_");
      await page.screenshot({ path: path.join(out, `${file}.png`) });
    }
    results.push({ ...result, from: `${side.stand.x},${side.stand.y}→${side.target}` });
  }
  return results;
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      swimming: { type: "boolean", default: false },
      part: { type: "string", default: "1/1" },
      only: { type: "string", default: "" },
      out: { type: "string", default: "qa/screenshots/interactables" },
    },
  });
  const [map] = positionals;
  if (!map) throw new Error("Usage: npx tsx qa/interactables.ts <map> [--part 1/3]");
  const [part, parts] = values.part.split("/").map(Number);
  const all = interactablesOf(map, values.swimming).filter(({ name }) =>
    name.includes(values.only),
  );
  const things = all.filter((_, i) => i % parts === part - 1);
  fs.mkdirSync(values.out, { recursive: true });

  const browser = await launchBrowser();
  const counts = { works: 0, FAILS: 0, "not checked": 0 };
  const queue = [...things];
  const work = async () => {
    const { page } = await openGame(browser, { width: 512, height: 288 });
    await assertOwnModules(page);
    for (let thing = queue.shift(); thing; thing = queue.shift()) {
      const results = await tryThing(page, map, thing, values.out);
      for (const outcome of ["works", "FAILS", "not checked"] as const) {
        const same = results.filter((result) => result.outcome === outcome);
        counts[outcome] += same.length;
        // One line for each different answer, with all the sides that gave it.
        for (const detail of new Set(same.map((result) => result.detail))) {
          const from = same.filter((result) => result.detail === detail).map(({ from }) => from);
          const where = from.some(Boolean) ? from.join(" ") : thing.where;
          console.log([outcome, map, thing.name, where, detail].filter(Boolean).join(" | "));
        }
      }
    }
  };
  const pages = Array.from({ length: Math.min(PAGES, things.length) }, work);
  await Promise.all(pages);
  if (part === 1 && !values.only) {
    for (const line of drawnWithoutEvent(map)) console.log(`no event | ${map} | ${line}`);
  }
  console.log(
    `${map}: ${counts.works} work, ${counts.FAILS} fail, ${counts["not checked"]} not checked`,
  );
  await browser.close();
  process.exitCode = counts.FAILS > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  process.exit(2);
});
