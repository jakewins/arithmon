import {
  battleCount,
  session,
  resetSession,
  type BattleResult,
  type GameSession,
  type PlayerState,
  type SkillState,
} from "./session";
import { cutMusic } from "./audio";
import { MAX_DARK_POWER } from "./combat/machine";
import { addItem, type Inventory } from "./item/inventory";
import { createKennel, SHELTER, storeMonster, type Kennels } from "./model/kennels";
import { DEFAULT_BALL, Monster, type MonthDay } from "./model/Monster";
import { START_BOND, type Acquisition } from "./model/bond";
import type { Plague } from "./model/plague";
import { DANTES_CONTACTS, type Contact } from "./contacts";
import type { StepTracker } from "./model/steps";
import {
  PLAIN_TRAITS,
  pointsFromSave,
  raisedFromSave,
  traitsForOldMonster,
  type RaisedStats,
  type TrainingPoints,
  type Traits,
} from "./model/traits";
import { applyStatus, lastingStatus } from "./combat/statusHandler";
import { currentStatusName, STATUSES } from "./data/statuses";
import { createMonsterRegistry, markSeen, markCaught } from "./model/monsterRegistry";
import { MAP_REGISTRY } from "./data/maps";
import { ITEMS } from "./data/items";
import { MONSTERS } from "./data/monsters";
import { savedTechniques } from "./data/techniques";
import { skillTree } from "./skilltree";

/** Players choose from slots 1 to 6, as upstream. */
export const SAVE_SLOTS = [1, 2, 3, 4, 5, 6];
/** Only the `autosave` action writes here. */
export const AUTOSAVE_SLOT = 0;

/**
 * Slot 1 is the key of the one save that the game had before slots. So that save needs no
 * conversion, and a tab with the old game still writes to a place that we read.
 */
function slotKey(slot: number): string {
  return slot === 1 ? "arithmon_save" : `arithmon_save_${slot}`;
}

interface SavedMonster {
  slug: string;
  level: number;
  totalXp: number;
  currentHp: number;
  /** Technique slugs the player has equipped (may differ from default moveset). */
  techniques: string[];
  /** The status that lasts after a battle. */
  lastingStatus?: string;
  /** Only in saves from before `lastingStatus`. Older versions stop at a name here that they do not know. */
  status?: { slug: string }[];
  /** Not in saves from before monsters had tastes. */
  traits?: Traits;
  /** Not in saves from before items could raise a stat. */
  raised?: RaisedStats;
  /** Not in saves from before fights gave training points. */
  training?: TrainingPoints;
  /** Only if it has its own. */
  name?: string;
  /** Not in saves from before the illness. */
  plague?: Plague | null;
  /** Not in saves from before monsters had a bond, as the next two. */
  bond?: number;
  acquisition?: Acquisition;
  steps?: number;
  /** Only if it won a level that the player has not seen yet, as in the daycare. */
  hasNewLevel?: true;
  /** Not in saves from before the page of a monster told its origin, as the next one. */
  acquiredOn?: MonthDay | null;
  ball?: string;
  /** Only if it belongs to somebody else. Not in saves from before the boy in Dryad's Grove gave RUFF away. */
  owner?: string;
}

export interface SavedLocation {
  mapKey: string;
  tileX: number;
  tileY: number;
  facing: string;
}

/** Maps whose key changed after the game began to save, by the old key. */
const RENAMED_MAPS: Record<string, string> = {
  cotton_town: "spyder_cotton_town",
  spyder_dragons_cave: "spyder_dragonscave",
  spyder_dryads_grove: "spyder_dryadsgrove",
  spyder_routeA: "spyder_routea",
  spyder_routeB: "spyder_routeb",
  spyder_routeC: "spyder_routec",
};

interface SaveData {
  version: 1;
  /** Local time, as in `2026-12-30 10:25`. Not in saves from before the slots. */
  time?: string;
  /** Seconds. Not in saves from before the player's card showed it. */
  playtime?: number;
  /** The map without menus, as a data URL. */
  screenshot?: string;
  player: {
    name: string;
    gender: string | null;
    template: string;
    money: number;
    monsters: SavedMonster[];
    inventory: Record<string, number>;
    variables: Record<string, string>;
    /**
     * Persistent Dark Power. Optional on the wire so saves written before
     * STORY-0231 still load — `loadGame` falls back to `MAX_DARK_POWER`.
     */
    darkPower?: number;
    /** Not in saves from before steps counted, as the next one. */
    steps?: number;
    stepTrackers?: Record<string, StepTracker>;
  };
  /** Items of other characters, by NPC slug, and those in the `LOCKER`. Not in older saves. */
  npcBags?: Record<string, Record<string, number>>;
  location: SavedLocation;
  faintTeleport?: { mapKey: string; tileX: number; tileY: number };
  skillStates: Record<string, SkillState>;
  skillEncounter: number;
  /** Where the version without boxes at the PC puts monsters. We leave it empty for that version. */
  monsterStorage: SavedMonster[];
  monsterRegistry: { seen: string[]; caught: string[] };
  battleResults?: BattleResult[];
  /** Only in saves from before `battleResults`: the last outcome for each trainer. */
  battleOutcomes?: Record<string, string>;
  /** Not in saves from before the slots. */
  bills?: Record<string, number>;
  /** Not in saves from before the shops had an end to their stock. */
  shopStock?: Record<string, number>;
  /** Not in saves from before the phone worked. */
  bank?: number;
  /** Not in saves from before the missions. */
  missions?: string[];
  /** Not in saves from before the phone worked. */
  seenTowns?: string[];
  /** Not in saves from before the contacts app. */
  contacts?: Contact[];
  kennels?: Record<
    string,
    { monsters: SavedMonster[]; visible: boolean; limit?: number; pairTiles?: number }
  >;
}

/** For a save that is damaged or from a newer version. A child of six has to understand it. */
export const CANNOT_OPEN_GAME =
  "This game can't open. It is still here. Ask a grown-up to help, or pick another game.";

/** What the save and load screens show of a slot. */
export type SlotContent =
  | { state: "empty" }
  /** There is a save that this version cannot load. */
  | { state: "damaged"; name?: string }
  | { state: "used"; name: string; time?: string; screenshot?: string };

function serializeMonster(m: Monster): SavedMonster {
  return {
    slug: m.slug,
    level: m.level,
    totalXp: m.totalXp,
    currentHp: m.currentHp,
    techniques: m.techniques.map((t) => t.slug),
    lastingStatus: lastingStatus(m)?.slug,
    traits: m.traits,
    raised: m.raised,
    training: m.training,
    name: m.name === MONSTERS[m.slug].name ? undefined : m.name,
    bond: m.bond,
    plague: m.plague,
    acquisition: m.acquisition,
    acquiredOn: m.acquiredOn,
    ball: m.ball,
    owner: m.owner,
    steps: m.steps,
    hasNewLevel: m.hasNewLevel || undefined,
  };
}

/** Rebuild saved monsters. One whose species is gone is left out, so that the rest still loads. */
function deserializeMonsters(saved: SavedMonster[], seedOf: SeedOf): Monster[] {
  const known = saved.filter((s) => MONSTERS[s?.slug]);
  for (const s of saved) {
    if (!MONSTERS[s?.slug]) console.warn(`save: no monster "${s?.slug}", it is left out`);
  }
  return known.map((s) => deserializeMonster(s, seedOf));
}

type SeedOf = (monster: SavedMonster) => string;

/**
 * Saves have no monster ids, so the seed is the player, the kind, and how many of the kind came before. Each load
 * gives the same, also when other kinds change places.
 */
function countingSeeds(player: string): SeedOf {
  const counts = new Map<string, number>();
  return ({ slug }) => {
    const count = counts.get(slug) ?? 0;
    counts.set(slug, count + 1);
    return `${player}/${slug}/${count}`;
  };
}

/** Its health is the same share as before, and it does not faint. */
function healthAfterChange(currentHp: number, before: number, now: number): number {
  return currentHp > 0 ? Math.max(1, Math.round((currentHp / before) * now)) : 0;
}

function deserializeMonster(s: SavedMonster, seedOf: SeedOf): Monster {
  if (!s.traits) return deserializeOldMonster(s, seedOf(s));
  return withSavedState(Monster.spawn(s.slug, s.level, s.traits), s);
}

/** Like all monsters then, it had no traits. It gets them now, so that trainers have no edge over the player. */
function deserializeOldMonster(s: SavedMonster, seed: string): Monster {
  const before = withSavedState(Monster.spawn(s.slug, s.level, PLAIN_TRAITS), s);
  const traits = traitsForOldMonster(s.slug, before.level, seed);
  const now = withSavedState(Monster.spawn(s.slug, s.level, traits), s);
  now.currentHp = healthAfterChange(before.currentHp, before.maxHp, now.maxHp);
  return now;
}

function withSavedState(m: Monster, s: SavedMonster): Monster {
  // Restore XP (may trigger level-ups if save was mid-level)
  const xpDiff = s.totalXp - m.totalXp;
  if (xpDiff > 0) m.addXp(xpDiff);
  m.setRaised(raisedFromSave(s.raised));
  m.setTraining(pointsFromSave(s.training));
  m.currentHp = Math.min(s.currentHp, m.maxHp);
  // Restore specific technique loadout
  const techniques = savedTechniques(s.techniques);
  if (techniques.length > 0) m.techniques = techniques;
  const statuses = s.lastingStatus ? [s.lastingStatus] : (s.status ?? []).map(({ slug }) => slug);
  for (const slug of statuses) {
    const name = currentStatusName(slug);
    if (STATUSES[name]) applyStatus(m, name);
  }
  m.status = lastingStatus(m);
  m.name = s.name ?? m.name;
  m.bond = s.bond ?? START_BOND;
  m.plague = s.plague ?? null;
  m.acquisition = s.acquisition ?? "unknown";
  m.acquiredOn = s.acquiredOn ?? null;
  m.ball = s.ball && ITEMS[s.ball] ? s.ball : DEFAULT_BALL;
  m.owner = s.owner;
  m.steps = s.steps ?? 0;
  m.hasNewLevel = s.hasNewLevel ?? false;
  if (!(m.level >= 1 && m.maxHp > 0 && m.currentHp >= 0)) throw new Error(`"${s.slug}" is damaged`);
  return m;
}

function resultsFromOldSave(outcomes: Record<string, string>): BattleResult[] {
  return Object.entries(outcomes).flatMap(([opponent, outcome]) =>
    outcome === "won" || outcome === "lost" ? [{ opponent, outcome }] : [],
  );
}

/**
 * Whoever beats Zoolander has the sledgehammer, and she cannot be fought again. In the first Route 3 she
 * gave none, and without it the boulder there closes the way for good.
 */
function giveMissingSledgehammer(inventory: Inventory, results: BattleResult[]) {
  const hasWon = results.some(
    ({ opponent, outcome }) => opponent === "spyder_route3_zoolander" && outcome === "won",
  );
  if (hasWon && !inventory.has("sledgehammer")) addItem(inventory, "sledgehammer");
}

/**
 * Billie comes on Route 2 until the player wins. Older versions took a loss for a win, or forgot a win if the
 * player left while Billie walked away. A result without a map is from an old save, and may be from Route 2.
 * One win there counts for good, whatever comes later. If it may have been a win there, nothing changes.
 */
function correctRoute2Billie(
  variables: GameSession["player"]["gameVariables"],
  results: BattleResult[],
) {
  const has = (outcome: string, location?: string) =>
    results.some(
      (r) => r.opponent === "spyder_billie" && r.outcome === outcome && r.location === location,
    );
  if (has("won", "spyder_route2")) variables.set("route2billie", "yes");
  else if (!has("won") && (has("lost", "spyder_route2") || has("lost"))) {
    variables.remove("route2billie");
  }
}

/** Older versions kept the answer to the barmaid of Cotton Town's café here. It means that the player has met her. */
function correctCafeBarmaid(variables: GameSession["player"]["gameVariables"]) {
  if (!variables.has("healchoice")) return;
  variables.set("introdcottoncafe2", "yes");
  variables.remove("healchoice");
}

/**
 * Versions before the bins had no first fight with Billie, so a player with a monster is past it: Route 1 is open.
 * A fight that is over does not come again. The versions we tried cannot save in the middle of it. If a save
 * says so, it ends as Billie ends it, or the fight comes and gives its scroll then.
 */
function correctFirstFight(player: GameSession["player"], results: BattleResult[]) {
  const { gameVariables: variables, monsters, inventory } = player;
  if (monsters.length === 0) return;
  // What Billie does at the end.
  if (variables.get("firstfightend") === "yes") {
    for (const monster of monsters) {
      monster.currentHp = monster.maxHp;
      monster.status = null;
    }
    variables.set("firstfightend", "no");
    variables.set("firstfightdue", "no");
  }
  const isFought = results.some(({ opponent }) => opponent === "spyder_billie");
  if (isFought || !variables.has("firstfightdue")) variables.set("firstfightdue", "no");
  if (variables.get("firstfightdue") === "yes") inventory.delete("friendship_scroll");
}

/** The first Omnichannel gave the cure at its door. The real one needs what Looten in Greenwash leaves behind. */
function takeBackFalseCure({ gameVariables }: GameSession["player"], results: BattleResult[]) {
  if (battleCount(results, "spyder_greenwash_looten", "won") === 0) {
    gameVariables.remove("hospitalcure");
  }
}

/** Older versions had the cure in the hospital, but it did nothing. Nobody can take it twice. */
function giveMissedCure({ player }: SaveData, { gameVariables, monsters }: GameSession["player"]) {
  const isOld = player.monsters.every((monster) => monster?.plague === undefined);
  if (!isOld || gameVariables.get("hospitalcure") !== "yes") return;
  for (const monster of monsters) monster.plague = "inoculated";
}

/**
 * What the player leaves in the Scoop is Billie's first monster. Without it, Billie would fight with two instead of
 * three. A player who has no monster yet can still choose there.
 */
function giveBillieAMonster({ gameVariables: variables, monsters }: GameSession["player"]) {
  if (monsters.length === 0 || variables.has("billie_choice")) return;
  const choice = variables.get("myintrochoice");
  variables.set("billie_choice", choice && MONSTERS[choice] ? choice : "budaye");
}

/** Where the next OverworldScene.init puts the player after a load. */
let pendingSavedLocation: SavedLocation | null = null;

/**
 * Return the saved location once (for initial spawn), then clear it.
 * Subsequent calls (from teleports) return null.
 */
export function consumeSavedLocation(): SavedLocation | null {
  const loc = pendingSavedLocation;
  pendingSavedLocation = null;
  return loc;
}

function toTime(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  const day = [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
  return `${day} ${two(date.getHours())}:${two(date.getMinutes())}`;
}

/**
 * The towns for a save from before the phone worked. Mom gives the phone in Cotton Town and marks Paper Town
 * too. The others count if the save names one of their maps.
 */
function townsFromOldSave({ player, location, faintTeleport, battleResults = [] }: SaveData) {
  const maps = [
    location.mapKey,
    faintTeleport?.mapKey,
    ...battleResults.map((battle) => battle.location),
  ];
  const wasIn = (town: string) =>
    maps.some((map) => map?.startsWith(`spyder_${town.split("_")[0]}_`));
  const hasPhone = (player.inventory.nu_phone ?? 0) > 0;
  return [
    ...(hasPhone ? ["cotton_town", "paper_town"] : []),
    ...["leather_town", "flower_city", "timber_town", "candy_town"].filter(wasIn),
  ];
}

/** An older version drops the contacts but keeps the app, and Dante comes only once. */
function contactsFromOldSave({ inventory, steps }: PlayerState): Contact[] {
  return inventory.has("app_contacts") ? DANTES_CONTACTS.map((c) => ({ ...c, steps })) : [];
}

/** Write the session to a slot. False if the browser refused it; then the slot is as before. */
export function saveGame(slot: number, location: SavedLocation, screenshot?: string): boolean {
  const p = session.player;
  const data: SaveData = {
    version: 1,
    time: toTime(new Date()),
    playtime: Math.round(session.playtime),
    screenshot,
    player: {
      name: p.name,
      gender: p.gender,
      template: p.template,
      money: p.money,
      monsters: p.monsters.map(serializeMonster),
      inventory: Object.fromEntries(p.inventory),
      variables: p.gameVariables.toRecord(),
      darkPower: p.darkPower,
      steps: p.steps,
      stepTrackers: p.stepTrackers,
    },
    npcBags: Object.fromEntries(
      [...session.npcBags].map(([slug, bag]) => [slug, Object.fromEntries(bag)]),
    ),
    location,
    faintTeleport: session.faintTeleport,
    skillStates: session.skillStates,
    skillEncounter: session.skillEncounter,
    monsterStorage: [],
    monsterRegistry: {
      seen: [...session.monsterRegistry.seen],
      caught: [...session.monsterRegistry.caught],
    },
    battleResults: session.battleResults,
    seenTowns: session.seenTowns,
    contacts: session.contacts,
    bank: session.bank,
    missions: session.missions,
    bills: session.bills,
    shopStock: session.shopStock,
    kennels: Object.fromEntries(
      Object.entries(session.kennels).map(([name, { monsters, visible, limit, pairTiles }]) => [
        name,
        { monsters: monsters.map(serializeMonster), visible, limit, pairTiles },
      ]),
    ),
  };
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(data));
    return true;
  } catch {
    // The storage is full or blocked.
    return false;
  }
}

/** "damaged" also covers a save from a newer version of the game. The parts may be damaged too. */
function readSave(slot: number): SaveData | "empty" | "damaged" {
  let raw: string | null;
  try {
    raw = localStorage.getItem(slotKey(slot));
  } catch {
    return "empty";
  }
  if (raw === null) return "empty";
  try {
    const data = JSON.parse(raw) as SaveData | null;
    return data?.version === 1 && data.player && data.location ? data : "damaged";
  } catch {
    return "damaged";
  }
}

export function readSlot(slot: number): SlotContent {
  const data = readSave(slot);
  if (typeof data === "string") return { state: data };
  const { name } = data.player;
  if (!restoreParts(data)) return { state: "damaged", name: name ? String(name) : undefined };
  return { state: "used", name, time: data.time, screenshot: data.screenshot };
}

export function deleteSave(slot: number): void {
  try {
    localStorage.removeItem(slotKey(slot));
  } catch {
    // The storage is blocked, so the slot was empty.
  }
}

/** Back to the state of a new game. No save changes. */
export function resetGame(): void {
  resetSession();
  // resetSession() replaces session.skillStates with a fresh {}. The
  // module-level skillTree singleton already ran register() against the
  // old object, so we need to re-seed entries against the new one or
  // getNextProblem() will throw on the first Recharge attempt.
  skillTree.reseed();
  pendingSavedLocation = null;
}

function restoreLocation(location: SavedLocation): SavedLocation {
  const mapKey = RENAMED_MAPS[location.mapKey] ?? location.mapKey;
  if (!MAP_REGISTRY[mapKey]) throw new Error(`no map "${mapKey}"`);
  if (![location.tileX, location.tileY].every(Number.isInteger)) throw new Error("no place");
  const facing = ["up", "down", "left", "right"].includes(location.facing)
    ? location.facing
    : "down";
  return { ...location, mapKey, facing };
}

/** The parts of a save that can fail to load if its content is wrong. Null if one does. */
function restoreParts(data: SaveData): ReturnType<typeof buildParts> | null {
  try {
    return buildParts(data);
  } catch (error) {
    console.warn("Cannot load a save:", error);
    return null;
  }
}

function buildParts(data: SaveData) {
  const monsterRegistry = createMonsterRegistry();
  for (const slug of data.monsterRegistry.seen) markSeen(monsterRegistry, slug);
  for (const slug of data.monsterRegistry.caught) markCaught(monsterRegistry, slug);

  const seedOf = countingSeeds(data.player.name);
  const monsters = deserializeMonsters(data.player.monsters, seedOf);
  // The story cannot go on without a monster, and the next save would lose them for good.
  if (monsters.length === 0 && data.player.monsters.length > 0) throw new Error("no known monster");
  const kennels: Kennels = {};
  for (const [name, box] of Object.entries(data.kennels ?? {})) {
    // One damaged box must not cost the player the whole save. The game makes it again when it needs it.
    if (!Array.isArray(box?.monsters)) {
      console.warn(`save: the box "${name}" is damaged, it is left out`);
      continue;
    }
    const { monsters: boxed, visible, limit } = box;
    const pairTiles = Number(box.pairTiles) > 0 ? Number(box.pairTiles) : undefined;
    kennels[name] = {
      monsters: deserializeMonsters(boxed, seedOf),
      visible,
      limit,
      ...(pairTiles && { pairTiles }),
    };
  }
  createKennel(kennels, SHELTER);
  for (const monster of deserializeMonsters(data.monsterStorage, seedOf)) {
    storeMonster(kennels, monster);
  }

  return {
    location: restoreLocation(data.location),
    // An item that is no longer in the game stays in the bag, but no screen lists it.
    inventory: new Map(Object.entries(data.player.inventory)),
    npcBags: new Map(
      Object.entries(data.npcBags ?? {}).map(([slug, bag]) => [slug, new Map(Object.entries(bag))]),
    ),
    monsterRegistry,
    kennels,
    monsters,
    variables: Object.entries(data.player.variables),
    battleResults: (data.battleResults ?? resultsFromOldSave(data.battleOutcomes ?? {})).filter(
      (result) => result?.opponent,
    ),
  };
}

/**
 * Replace the session with a save. Start OverworldScene next: it puts the player on the saved tile.
 * False if the slot has no save that we can read; then the session is as before.
 */
export function loadGame(slot: number): boolean {
  const data = readSave(slot);
  if (typeof data === "string") return false;

  const parts = restoreParts(data);
  if (!parts) return false;

  resetGame();
  cutMusic();

  const p = session.player;
  p.name = data.player.name;
  p.gender = data.player.gender;
  p.template = data.player.template;
  p.money = data.player.money;
  p.darkPower = data.player.darkPower ?? MAX_DARK_POWER;
  p.monsters = parts.monsters;
  p.inventory = parts.inventory;
  for (const [key, value] of parts.variables) p.gameVariables.set(key, value);
  correctRoute2Billie(p.gameVariables, parts.battleResults);
  correctCafeBarmaid(p.gameVariables);
  giveMissingSledgehammer(p.inventory, parts.battleResults);
  takeBackFalseCure(p, parts.battleResults);
  giveMissedCure(data, p);
  p.steps = data.player.steps ?? 0;
  p.stepTrackers = data.player.stepTrackers ?? {};
  // A tab with an older version saves the variable but not the tracker. Without this, no event would add it again.
  if (!p.stepTrackers.steps_bonding) p.gameVariables.remove("start_bonding");
  correctFirstFight(p, parts.battleResults);
  giveBillieAMonster(p);

  session.playtime = data.playtime ?? 0;
  session.faintTeleport = data.faintTeleport;
  skillTree.restore(data.skillStates, data.skillEncounter);
  session.monsterRegistry = parts.monsterRegistry;
  session.battleResults = parts.battleResults;
  session.npcBags = parts.npcBags;
  session.seenTowns = data.seenTowns ?? townsFromOldSave(data);
  session.contacts = data.contacts ?? contactsFromOldSave(p);
  session.bank = data.bank ?? 0;
  session.missions = data.missions ?? [];
  session.bills = data.bills ?? {};
  session.shopStock = data.shopStock ?? {};
  session.kennels = parts.kennels;

  pendingSavedLocation = parts.location;
  return true;
}
