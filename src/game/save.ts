import { session, resetSession, type BattleResult, type SkillState } from "./session";
import { MAX_DARK_POWER } from "./combat/machine";
import { Monster } from "./model/Monster";
import { createMonsterRegistry, markSeen, markCaught } from "./model/monsterRegistry";
import { MONSTERS } from "./data/monsters";
import { TECHNIQUES } from "./data/techniques";
import { skillTree } from "./skilltree";

const SAVE_KEY = "arithmon_save";

interface SavedMonster {
  slug: string;
  level: number;
  totalXp: number;
  currentHp: number;
  /** Technique slugs the player has equipped (may differ from default moveset). */
  techniques: string[];
}

interface SavedLocation {
  mapKey: string;
  tileX: number;
  tileY: number;
  facing: string;
}

interface SaveData {
  version: 1;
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
  };
  /** Items of other characters, by NPC slug. Not in older saves. */
  npcBags?: Record<string, Record<string, number>>;
  location: SavedLocation;
  faintTeleport?: { mapKey: string; tileX: number; tileY: number };
  skillStates: Record<string, SkillState>;
  skillEncounter: number;
  monsterStorage: SavedMonster[];
  monsterRegistry: { seen: string[]; caught: string[] };
  battleResults?: BattleResult[];
  /** Only in saves from before `battleResults`: the last outcome for each trainer. */
  battleOutcomes?: Record<string, string>;
}

function serializeMonster(m: Monster): SavedMonster {
  return {
    slug: m.slug,
    level: m.level,
    totalXp: m.totalXp,
    currentHp: m.currentHp,
    techniques: m.techniques.map((t) => t.slug),
  };
}

/** Rebuild saved monsters. One whose species is gone is left out, so that the rest still loads. */
function deserializeMonsters(saved: SavedMonster[]): Monster[] {
  const known = saved.filter((s) => MONSTERS[s.slug]);
  for (const s of saved) {
    if (!MONSTERS[s.slug]) console.warn(`save: no monster "${s.slug}", it is left out`);
  }
  return known.map(deserializeMonster);
}

function deserializeMonster(s: SavedMonster): Monster {
  const m = Monster.spawn(s.slug, s.level);
  // Restore XP (may trigger level-ups if save was mid-level)
  const xpDiff = s.totalXp - m.totalXp;
  if (xpDiff > 0) m.addXp(xpDiff);
  m.currentHp = Math.min(s.currentHp, m.maxHp);
  // Restore specific technique loadout
  if (s.techniques.length > 0) {
    const techs = s.techniques.map((slug) => TECHNIQUES[slug]).filter((t) => t != null);
    if (techs.length > 0) m.techniques = techs;
  }
  return m;
}

function resultsFromOldSave(outcomes: Record<string, string>): BattleResult[] {
  return Object.entries(outcomes).flatMap(([opponent, outcome]) =>
    outcome === "won" || outcome === "lost" ? [{ opponent, outcome }] : [],
  );
}

/** Current player location, updated by OverworldScene. */
let currentLocation: SavedLocation = { mapKey: "starter", tileX: 10, tileY: 7, facing: "down" };

/** Called by OverworldScene on init/teleport to track current position. */
export function updateSaveLocation(mapKey: string, tileX: number, tileY: number, facing: string) {
  currentLocation = { mapKey, tileX, tileY, facing };
}

/** Pending saved location for the first OverworldScene.init call. */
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

/** Serialize session to JSON and write to localStorage. False if the browser refused it. */
export function saveGame(): boolean {
  const p = session.player;
  const data: SaveData = {
    version: 1,
    player: {
      name: p.name,
      gender: p.gender,
      template: p.template,
      money: p.money,
      monsters: p.monsters.map(serializeMonster),
      inventory: Object.fromEntries(p.inventory),
      variables: p.gameVariables.toRecord(),
      darkPower: p.darkPower,
    },
    npcBags: Object.fromEntries(
      [...session.npcBags].map(([slug, bag]) => [slug, Object.fromEntries(bag)]),
    ),
    location: currentLocation,
    faintTeleport: session.faintTeleport,
    skillStates: session.skillStates,
    skillEncounter: session.skillEncounter,
    monsterStorage: session.monsterStorage.map(serializeMonster),
    monsterRegistry: {
      seen: [...session.monsterRegistry.seen],
      caught: [...session.monsterRegistry.caught],
    },
    battleResults: session.battleResults,
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    // localStorage may be unavailable (private browsing, quota exceeded)
    return false;
  }
}

/** Check if a save exists in localStorage. */
export function hasSave(): boolean {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * Remove any persisted save and reset the in-memory session back to defaults.
 * Called when the player picks "New Game" from the title screen — we don't
 * want stale monsters or variables from a previous run leaking into the new
 * playthrough.
 */
export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // localStorage may be unavailable; in-memory reset still happens below.
  }
  resetSession();
  // resetSession() replaces session.skillStates with a fresh {}. The
  // module-level skillTree singleton already ran register() against the
  // old object, so we need to re-seed entries against the new one or
  // getNextProblem() will throw on the first Recharge attempt.
  skillTree.reseed();
  currentLocation = { mapKey: "starter", tileX: 10, tileY: 7, facing: "down" };
  pendingSavedLocation = null;
}

/**
 * Load save from localStorage into the session.
 * Returns the saved location so OverworldScene can spawn there,
 * or null if no save exists.
 */
export function loadGame(): SavedLocation | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  let data: SaveData;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (data.version !== 1) return null;

  // Restore player state
  const p = session.player;
  p.name = data.player.name;
  p.gender = data.player.gender;
  p.template = data.player.template;
  p.money = data.player.money;
  p.darkPower = data.player.darkPower ?? MAX_DARK_POWER;

  // Monsters
  p.monsters = deserializeMonsters(data.player.monsters);

  // An item that is no longer in the game stays in the bag, but no screen lists it.
  p.inventory = new Map(Object.entries(data.player.inventory));
  session.npcBags = new Map(
    Object.entries(data.npcBags ?? {}).map(([slug, bag]) => [slug, new Map(Object.entries(bag))]),
  );

  // Game variables
  for (const [key, value] of Object.entries(data.player.variables)) {
    p.gameVariables.set(key, value);
  }

  // Location
  currentLocation = data.location;

  // Faint teleport
  session.faintTeleport = data.faintTeleport;

  skillTree.restore(data.skillStates, data.skillEncounter);

  // Monster storage
  session.monsterStorage = deserializeMonsters(data.monsterStorage);

  // Monster registry
  const reg = createMonsterRegistry();
  for (const slug of data.monsterRegistry.seen) markSeen(reg, slug);
  for (const slug of data.monsterRegistry.caught) markCaught(reg, slug);
  (session as { monsterRegistry: typeof reg }).monsterRegistry = reg;

  session.battleResults = data.battleResults ?? resultsFromOldSave(data.battleOutcomes ?? {});

  pendingSavedLocation = data.location;
  return data.location;
}
