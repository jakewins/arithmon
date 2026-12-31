/** Finds what the player can press the button at on a map, from upstream's files. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { readMessages } from "../scripts/campaign/ours";
import {
  argsOf,
  MOD,
  nameOf,
  reachableMaps,
  readCampaignMap,
  readDb,
  ROOT,
  type CampaignMap,
  type GameEvent,
} from "../scripts/campaign/upstream";
import type { Direction } from "./harness";
import type { WalkabilityBaseline } from "./walkabilityDiff";

export interface Tile {
  x: number;
  y: number;
}

export interface StoryState {
  /** Null takes a variable away that `setupGame` sets. */
  variables: Record<string, string | null>;
  won: string[];
  items: string[];
  monsters: string[];
  money: number;
}

export interface Side {
  /** Start here and walk one step to `stand`. The same tile if no step leads there. */
  from: Tile;
  walk: Direction;
  stand: Tile;
  facing: Direction;
  target: string;
  /** Upstream stops the player who walks on. */
  isBlocked: boolean;
  /** A door or a scene starts on `stand`. */
  isBusy: boolean;
}

export interface Expected {
  texts: string[];
  /** What comes after them, which the check does not play. */
  after?: "question" | "battle" | "screen" | "change of map";
  /** How many of each item the player gets, or loses. Only up to `after`. */
  items: Record<string, number>;
}

interface Target {
  /** A character. Without one the target is the box of the event. */
  slug?: string;
  /** A free tile to start from. */
  lookFrom: Tile;
  sidesAt(at?: Tile, taken?: string[]): Side[];
}

export interface Interactable {
  name: string;
  where: string;
  state: StoryState;
  expected: Expected;
  target: Target;
  /** Upstream runs these in the same state too, and shows both texts. */
  alsoAnswer: { name: string; expected: Expected }[];
  /** Why it cannot be tried. */
  problem?: string;
  /** Ours has another event in its place on purpose, and why. */
  changed?: string;
}

const STEPS: Record<string, { dx: number; dy: number; facing: Direction }> = {
  u: { dx: 0, dy: -1, facing: "up" },
  d: { dx: 0, dy: 1, facing: "down" },
  l: { dx: -1, dy: 0, facing: "left" },
  r: { dx: 1, dy: 0, facing: "right" },
};

const AFTER: Record<string, Expected["after"]> = {
  translated_dialog_choice: "question",
  choice_monster: "question",
  choice_npc: "question",
  open_shop: "screen",
  open_journal: "screen",
  access_pc: "screen",
  tune_radio: "screen",
  fishing: "screen",
  get_player_monster: "screen",
  trading: "screen",
  start_battle: "battle",
  wild_encounter: "battle",
  wild_encounter_to_win: "battle",
  transition_teleport: "change of map",
  teleport: "change of map",
};

const isPress = (e: GameEvent) => e.conditions.some((c) => nameOf(c) === "button_pressed");
const isPlainStart = (e: GameEvent) => !e.conditions.some((c) => nameOf(c) === "char_at");

/** The character or the place that the event is about. */
function targetOf({ conditions, box }: GameEvent): string {
  return conditions.find((c) => nameOf(c) === "char_facing_char") ?? box.join(",");
}

interface NpcRecord {
  slug: string;
  speech?: { profile?: { default?: Record<string, string | null> } };
}

let texts: Map<string, string> | undefined;
let npcs: Map<string, NpcRecord> | undefined;

function expectedOf(event: GameEvent): Expected {
  texts ??= readMessages(join(MOD, "l18n/en_US/LC_MESSAGES/base.po"));
  npcs ??= readDb<NpcRecord>("npc");
  const said: string[] = [];
  const items: Record<string, number> = {};
  for (const action of event.actions) {
    const [first, field, owner = "player"] = argsOf(action);
    const name = nameOf(action);
    if (name === "add_item" && owner === "player") {
      items[first] = (items[first] ?? 0) + Number(field || 1);
    }
    if (name === "translated_dialog") said.push(texts.get(first) ?? first);
    else if (name === "char_talk") {
      const key = npcs.get(first)?.speech?.profile?.default?.[field];
      if (key) said.push(texts.get(key) ?? key);
    } else if (AFTER[name]) return { texts: said, items, after: AFTER[name] };
  }
  return { texts: said, items };
}

/** A state in which the conditions are true, or why there is none. */
function stateFor(conditions: string[], base: Record<string, string>): StoryState | string {
  const variables = new Map<string, string | null>(Object.entries(base));
  const wanted = new Map<string, string>();
  const unwanted: [string, string | undefined][] = [];
  const state: StoryState = {
    variables: {},
    won: [],
    items: [],
    monsters: ["rockitten"],
    money: 5000,
  };
  const lost: string[] = [];
  let size: number | undefined;
  for (const condition of conditions) {
    const is = condition.startsWith("is ");
    const args = argsOf(condition);
    switch (nameOf(condition)) {
      case "variable_set": {
        const [name, value] = args[0].split(":");
        if (!is) unwanted.push([name, value]);
        else if ((wanted.get(name) ?? value) !== value) return `${name} needs two values`;
        else wanted.set(name, value ?? wanted.get(name) ?? "no"); // An answer, where any will do.
        break;
      }
      case "battle_outcome":
        if (args[1] === "won") (is ? state.won : lost).push(args[2]);
        else if (is) return `not supported: ${condition}`;
        break;
      case "battle_outcome_count":
        if (is) return `not supported: ${condition}`;
        break;
      case "has_item":
        if (is) state.items.push(args[1]);
        break;
      case "has_monster":
        if (is) state.monsters.push(args[1]);
        break;
      case "party_size": {
        const n = Number(args[2]);
        const isMore = args[1].startsWith("greater") === is;
        if (args[1] === "equals") size = is ? n : n + 1;
        else size = isMore ? n + (is && !args[1].endsWith("equal") ? 1 : 0) : Math.max(0, n - 1);
        if (!is && args[1] === "greater_than") size = n;
        break;
      }
      case "money_is":
        if (is) state.money = args[1].startsWith("less") ? Number(args[2]) - 1 : Number(args[2]);
        break;
      case "char_defeated":
        if (is) return `not supported: ${condition}`;
        break;
      case "button_pressed":
      case "char_facing":
      case "char_facing_char":
      case "char_facing_tile":
      case "char_at":
      case "char_exists":
        break;
      default:
        return `not supported: ${condition}`;
    }
  }
  for (const [name, value] of wanted) variables.set(name, value);
  for (const [name, value] of unwanted) {
    const now = variables.get(name);
    if (now === undefined || now === null || (value !== undefined && now !== value)) {
      if (!variables.has(name)) variables.set(name, null);
      continue;
    }
    if (wanted.has(name)) return `${name} is needed and not wanted`;
    variables.set(name, null);
  }
  if (state.won.some((slug) => lost.includes(slug))) return "a battle is both won and not won";
  if (size !== undefined) {
    while (state.monsters.length < size) state.monsters.push("nut");
    state.monsters.length = size;
  }
  state.variables = Object.fromEntries(variables);
  return state;
}

/** Is the condition true in the state? Undefined for those about places and keys. */
function holds(condition: string, state: StoryState): boolean | undefined {
  const args = argsOf(condition);
  const isTrue = () => {
    switch (nameOf(condition)) {
      case "variable_set": {
        const [name, value] = args[0].split(":");
        const now = state.variables[name] ?? undefined;
        return value === undefined ? now !== undefined : now === value;
      }
      case "battle_outcome":
        return args[1] === "won" && state.won.includes(args[2]);
      case "battle_outcome_count":
        return state.won.includes(args[2]);
      case "has_item":
        return state.items.includes(args[1]);
      case "has_monster":
        return state.monsters.includes(args[1]);
      case "party_size":
        return compare(state.monsters.length, args[1], Number(args[2]));
      case "money_is":
        return compare(state.money, args[1], Number(args[2]));
      default:
        return undefined;
    }
  };
  const result = isTrue();
  return result === undefined ? undefined : result === condition.startsWith("is ");
}

function compare(a: number, how: string, b: number): boolean {
  switch (how) {
    case "less_than":
      return a < b;
    case "less_or_equal":
      return a <= b;
    case "greater_than":
      return a > b;
    case "greater_or_equal":
      return a >= b;
    case "equals":
      return a === b;
    default:
      throw new Error(`unknown comparison ${how}`);
  }
}

const isFalse = (condition: string, state: StoryState) => holds(condition, state) === false;

const answers = (event: Pick<GameEvent, "conditions">, state: StoryState) =>
  !event.conditions.some((c) => isFalse(c, state));

/** As `stateFor`, but no event of `rivals` may answer too, if there is such a state. */
function stateForOnly(
  conditions: string[],
  rivals: GameEvent[],
  base: Record<string, string>,
): StoryState | string {
  let wanted = conditions;
  let state = stateFor(wanted, base);
  if (typeof state === "string") return state;
  const answering = (now: StoryState) => rivals.filter((rival) => answers(rival, now));
  for (;;) {
    const now: StoryState = state;
    const active = answering(now);
    const better = active
      .flatMap((rival) => rival.conditions)
      .filter((c) => holds(c, now) !== undefined)
      .map((c) => [
        ...wanted,
        c.startsWith("is ") ? c.replace("is", "not") : c.replace("not", "is"),
      ])
      .flatMap((conditions) => {
        const next = stateFor(conditions, base);
        const isWrong = typeof next === "string" || conditions.some((c) => isFalse(c, next));
        return isWrong ? [] : [{ conditions, next, rest: answering(next).length }];
      })
      .sort((a, b) => a.rest - b.rest)[0];
    if (!better || better.rest >= active.length) break;
    wanted = better.conditions;
    state = better.next;
  }
  const broken = conditions.find((c) => isFalse(c, state));
  return broken ? `no state made for: ${broken}` : state;
}

/** The free sides of a tile, by upstream's walls. The best way there is straight on. */
function sidesOfTile(
  walls: WalkabilityBaseline,
  reachable: Set<string>,
  at: Tile,
  taken: string[],
  busy: Set<string>,
): Side[] {
  const target = `${at.x},${at.y}`;
  const isTaken = taken.includes(target);
  const canWalk = (from: Tile, dir: string) => walls.moves[`${from.x},${from.y}`]?.includes(dir);
  return Object.entries(STEPS).flatMap(([dir, { dx, dy, facing }]) => {
    const stand = { x: at.x - dx, y: at.y - dy };
    const key = `${stand.x},${stand.y}`;
    if (!reachable.has(key) || taken.includes(key)) return [];
    const isBlocked = isTaken || !canWalk(stand, dir);
    const ways = [dir, ...Object.keys(STEPS).filter((d) => d !== dir)].flatMap((d) => {
      const from = { x: stand.x - STEPS[d].dx, y: stand.y - STEPS[d].dy };
      const fromKey = `${from.x},${from.y}`;
      const isOpen = reachable.has(fromKey) && !taken.includes(fromKey) && canWalk(from, d);
      return isOpen ? [{ from, walk: STEPS[d].facing, isBusy: busy.has(fromKey), d }] : [];
    });
    ways.sort((a, b) => Number(a.isBusy) - Number(b.isBusy));
    // Without a wall ahead only a straight walk ends with the right look.
    const way = isBlocked ? ways[0] : ways.find(({ d }) => d === dir);
    if (!way && !isBlocked) return [];
    // A push from `stand` itself is enough against a wall.
    const isUsed = way && !(way.isBusy && isBlocked);
    const { from, walk } = isUsed ? way : { from: stand, walk: facing };
    return [{ from, walk, stand, facing, target, isBlocked, isBusy: busy.has(key) }];
  });
}

function boxTiles([x, y, width, height]: GameEvent["box"]): Tile[] {
  const tiles: Tile[] = [];
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) tiles.push({ x: x + i, y: y + j });
  }
  return tiles;
}

interface LeftOut {
  because: string;
  story?: string;
  instead?: Record<string, OurEvent>;
}

interface OurEvent {
  x: number;
  y: number;
  width?: number;
  height?: number;
  conditions: string[];
  actions: string[];
}

/** Events of upstream that we changed or do not have yet, on purpose. */
function readLeftOut(slug: string): Record<string, LeftOut> {
  const file = join(ROOT, "scripts/campaign/left-out-events.yaml");
  return parse(readFileSync(file, "utf8"))[slug] ?? {};
}

/** `isSwimming`: for a player with the surfboard, by the baseline in the map's folder `swimming`. */
export function interactablesOf(slug: string, isSwimming = false): Interactable[] {
  const { events } = readCampaignMap(slug, new Map());
  const dir = join(ROOT, "baseline/map", slug, isSwimming ? "swimming" : "");
  if (!existsSync(join(dir, "reach.json"))) {
    throw new Error(`${dir} has no walkability baseline. Make one with the baseline skill.`);
  }
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), "utf8"));
  const walls = read("walkability.json") as WalkabilityBaseline;
  const { reachable: tiles, cut_off_by_npcs: cutOff } = read("reach.json") as {
    reachable: string[];
    cut_off_by_npcs: string[];
  };
  const reachable = new Set([...tiles, ...cutOff]);
  const leftOut = readLeftOut(slug);
  /** Our own events that take a character away from a player on these tiles. */
  const takenAway = Object.values(leftOut)
    .flatMap(({ instead }) => Object.values(instead ?? {}))
    .filter(({ conditions }) => conditions.some((c) => nameOf(c) === "char_at"))
    .map(({ x, y, width = 1, height = 1, conditions, actions }) => ({
      box: [x, y, width, height] as GameEvent["box"],
      conditions,
      actions,
    }));
  const scenes = events.filter(
    (e) => !isPress(e) && !isPlainStart(e) && !/encounter|battle\d/i.test(e.name),
  );
  /** Doors and scenes start on these tiles, if the player is in this state. */
  const busyIn = (state: StoryState, npc?: string) =>
    new Set(
      [...scenes, ...takenAway.filter(({ actions }) => actions.includes(`remove_npc ${npc}`))]
        .filter((e) => answers(e, state))
        .flatMap(({ box }) => boxTiles(box).map(({ x, y }) => `${x},${y}`)),
    );
  /** The nearest free tile that does not touch the place, so that the player is not in the way. */
  const nearestTo = ([x, y]: number[], busy: Set<string>): Tile => {
    const away = (tile: Tile) => Math.abs(tile.x - x) + Math.abs(tile.y - y);
    const free = tiles
      .filter((tile) => !busy.has(tile))
      .map((tile) => tile.split(",").map(Number))
      .map(([x, y]) => ({ x, y }))
      .sort((a, b) => away(a) - away(b));
    return free.find((tile) => away(tile) > 2) ?? free[0];
  };

  return events.filter(isPress).map((event) => {
    const { because, story, instead } = leftOut[event.name] ?? {};
    const facing = event.conditions.find((c) => nameOf(c) === "char_facing_char");
    const npc = facing && argsOf(facing)[1];
    const makers = events.filter((e) => e.actions.some((a) => a.startsWith(`create_npc ${npc},`)));
    const rivals = events.filter(
      (e) => isPress(e) && e !== event && targetOf(e) === targetOf(event),
    );
    // The first of upstream's events that can put them there in this state.
    const options = npc ? makers.filter(isPlainStart) : [undefined];
    const states = options.map((maker) =>
      stateForOnly([...event.conditions, ...(maker?.conditions ?? [])], rivals, walls.variables),
    );
    const state = states.find((s) => typeof s !== "string");
    const problem = state
      ? undefined
      : (states[0] ?? (makers.length ? `${npc} comes only in a scene` : `no event makes ${npc}`));
    const isState = state !== undefined && typeof state !== "string";
    const known = isState ? state : (stateFor([], walls.variables) as StoryState);
    if (isSwimming) known.items.push("surfboard");
    const busy = busyIn(known, npc);
    const standsOn = event.conditions.some((c) => nameOf(c) === "char_at");
    const look = event.conditions.find((c) => nameOf(c) === "char_facing");
    const sidesAt = (at?: Tile, taken: string[] = []) =>
      (at ? [at] : boxTiles(event.box)).flatMap((tile) => {
        if (!standsOn || !look) return sidesOfTile(walls, reachable, tile, taken, busy);
        // The event names the tile of the player, not the one ahead.
        const step = Object.values(STEPS).find((s) => s.facing === argsOf(look)[1])!;
        const ahead = { x: tile.x + step.dx, y: tile.y + step.dy };
        const isHere = (side: Side) => side.stand.x === tile.x && side.stand.y === tile.y;
        return sidesOfTile(walls, reachable, ahead, taken, busy).filter(isHere);
      });
    const both = isState ? rivals.filter((rival) => answers(rival, known)) : [];
    const maker = makers.find((e) => isPlainStart(e) && answers(e, known));
    const madeAt = maker?.actions.find((a) => a.startsWith(`create_npc ${npc},`));
    const place = madeAt ? argsOf(madeAt).slice(1, 3).map(Number) : event.box.slice(0, 2);
    return {
      name: event.name,
      where: event.box.slice(0, 2).join(","),
      state: known,
      expected: expectedOf(event),
      alsoAnswer: both.map((e) => ({ name: e.name, expected: expectedOf(e) })),
      target: { slug: npc, lookFrom: nearestTo(place, busy), sidesAt },
      problem:
        because && !instead
          ? `left out on purpose${story ? ` until ${story}` : ""}: ${because}`
          : (problem as string | undefined),
      changed: instead && because,
    };
  });
}

/** Top tile of each cell that is above the ground layer. */
function drawnOn({ tiled }: CampaignMap, tile: Tile): string[] {
  return tiled.layers
    .slice(1)
    .map(({ cells }) => cells[tile.y * tiled.width + tile.x])
    .filter(Boolean);
}

/** Tiles that are a sign or an object with an event elsewhere in the campaign, but have none here. */
export function drawnWithoutEvent(slug: string): string[] {
  const uses = new Map<string, { withEvent: number; name: string; total: number }>();
  const maps = reachableMaps();
  /** An empty name for a character: it can stand anywhere. */
  const eventsAt = (map: CampaignMap) => {
    const at = new Map<string, string>();
    for (const e of map.events) {
      for (const action of e.actions.filter((a) => nameOf(a) === "create_npc")) {
        at.set(argsOf(action).slice(1, 3).join(","), "");
      }
      if (!isPress(e)) continue;
      const look = e.conditions.find((c) => nameOf(c) === "char_facing");
      const step = Object.values(STEPS).find((s) => look && s.facing === argsOf(look)[1]);
      const { dx, dy } = step ?? { dx: 0, dy: 0 };
      for (const { x, y } of boxTiles(e.box)) at.set(`${x + dx},${y + dy}`, e.name);
    }
    return at;
  };
  for (const map of maps) {
    const at = eventsAt(map);
    for (let i = 0; i < map.tiled.width * map.tiled.height; i++) {
      const tile = { x: i % map.tiled.width, y: Math.floor(i / map.tiled.width) };
      for (const id of drawnOn(map, tile)) {
        const use = uses.get(id) ?? { withEvent: 0, name: "", total: 0 };
        const name = at.get(`${tile.x},${tile.y}`);
        uses.set(id, {
          withEvent: use.withEvent + (name ? 1 : 0),
          name: name ? `${map.slug} ${name}` : use.name,
          total: use.total + 1,
        });
      }
    }
  }
  const map = maps.find((m) => m.slug === slug);
  if (!map) return [];
  const at = eventsAt(map);
  const out: string[] = [];
  for (let i = 0; i < map.tiled.width * map.tiled.height; i++) {
    const tile = { x: i % map.tiled.width, y: Math.floor(i / map.tiled.width) };
    if (at.has(`${tile.x},${tile.y}`)) continue;
    for (const id of drawnOn(map, tile)) {
      const { withEvent, total, name } = uses.get(id)!;
      // Used mostly with an event, so a player expects one.
      if (withEvent < 2 || withEvent / total < 0.5) continue;
      out.push(
        `${tile.x},${tile.y} | drawn as in ${name} | ${withEvent} of ${total} have an event`,
      );
    }
  }
  return out;
}
