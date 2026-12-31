import { MAX_DARK_POWER } from "./combat/machine";
import type { GameVariables } from "./event/types";
import { type Inventory, createInventory } from "./item/inventory";
import { type Kennels, SHELTER, storeMonster } from "./model/kennels";
import { Monster, PARTY_LIMIT } from "./model/Monster";
import type { Contact } from "./contacts";
import type { StepTracker } from "./model/steps";
import { type MonsterRegistry, createMonsterRegistry, markCaught } from "./model/monsterRegistry";

/**
 * Typed player state — mirrors Tuxemon's NPCState for the player character.
 * Typed fields are set via `set_char_attribute`; freeform event scripting
 * state lives in `gameVariables` (set via `set_variable`).
 */
export interface PlayerState {
  name: string;
  gender: string | null;
  template: string;
  monsters: Monster[];
  inventory: Inventory;
  money: number;
  gameVariables: GameVariables;
  /**
   * Dark Power carried between battles. `CombatScene` seeds the in-battle
   * `CombatMachine.darkPower` from this on init and writes the post-battle
   * value back on shutdown, so spending DP in fight A persists into fight B
   * (and forces a Recharge math problem if you ran it empty).
   */
  darkPower: number;
  steps: number;
  /** By id. Events add, read and remove them. */
  stepTrackers: Record<string, StepTracker>;
}

export interface FaintTeleport {
  mapKey: string;
  tileX: number;
  tileY: number;
}

export interface SkillState {
  /** Leitner box 0–4. Higher = better known. */
  box: number;
  /** Global encounter counter value when this node was last practiced. */
  lastSeen: number;
  /** The node has reached box 2. Stays true after a miss, when the box goes back to 0. */
  passed?: boolean;
}

export type BattleOutcome = "won" | "lost" | "draw";

/** One trainer battle of the player. */
export interface BattleResult {
  /** Slug of the trainer. */
  opponent: string;
  outcome: BattleOutcome;
  /** Map key. This and the next two are missing for battles from old saves. */
  location?: string;
  turns?: number;
  /** When it ended, in seconds since 1970 as upstream. */
  timestamp?: number;
}

/** How many battles against this trainer ended this way. */
export function battleCount(
  results: BattleResult[],
  opponent: string,
  outcome: BattleOutcome,
): number {
  return results.filter((r) => r.opponent === opponent && r.outcome === outcome).length;
}

/**
 * Top-level game state — mirrors Tuxemon's SaveData.
 * In-memory only for now (resets on browser refresh).
 */
export interface GameSession {
  player: PlayerState;
  faintTeleport?: FaintTeleport;
  /** Seconds, over all saves. */
  playtime: number;
  /** The bubble above the player, from `set_bubble`. Not saved, as upstream. */
  playerBubble?: string;
  /** Per-skill Leitner state, keyed by skill id (e.g. "K.OA.A.5"). */
  skillStates: Record<string, SkillState>;
  /** Global encounter counter for skill practice. */
  skillEncounter: number;
  /** Tracks which monster species have been seen/caught. */
  monsterRegistry: MonsterRegistry;
  /** Every trainer battle, oldest first. Running away leaves no entry. */
  battleResults: BattleResult[];
  /**
   * Per-NPC dynamic parties. Populated by `add_monster <slug>,<level>,<npc>`
   * (e.g. the First Fight assigns Billie a copy of the player's scoop pick).
   * `start_battle` reads this first, then falls back to the static party in
   * `npcParties.ts` if there's no dynamic entry. Cleared on new game.
   */
  npcParties: Map<string, Monster[]>;
  /** Items of other characters, by NPC slug. Use `bagOf` to read or change one. */
  npcBags: Map<string, Inventory>;
  /** What is left in the shops, by `shop:ware`. A ware that is not here has its first stock. */
  shopStock: Record<string, number>;
  /** Towns that the map of the phone names, as upstream's slugs, the first seen first. */
  seenTowns: string[];
  /** In the phone's app, the first added first. */
  contacts: Contact[];
  /** Money in the bank, which the phone moves to and from the wallet. */
  bank: number;
  /** Slugs of the missions that the player was given, also when they are done. */
  missions: string[];
  /** Cathedral billing accounts, keyed by bill name (e.g. "bill_cathedral"). */
  bills: Record<string, number>;
  /** The battle background that `set_environment` chose. It stays on maps that choose none. */
  environment: string;
  /** Whether the current map is indoors. */
  inside: boolean;
  /** Current map type tag (e.g. "clinic", "shop"). */
  locationType: string;
  /** Current map key. */
  mapKey: string;
  /**
   * Map metadata pulled from the active TMX's top-level `<properties>`
   * (`slug`, `north`, `south`, `east`, `west`). Backs `${{map_name}}`,
   * `${{map_desc}}`, and the cardinal-direction placeholders rendered by the
   * `welcome_location_*` / `here_to_*` map signs. `slug` is the bare upstream
   * map slug (e.g. `route2`, `paper_town`) — distinct from `mapKey`, which is
   * the prefixed registry key (`spyder_route2`). `null` outside an active map.
   */
  mapMeta: {
    slug: string;
    north: string;
    south: string;
    east: string;
    west: string;
  } | null;
  /** The boxes at the PC for monsters. The player's items there are in the bag of `LOCKER`. */
  kennels: Kennels;
  /** Slug of the currently playing music track (or null). Written by `play_music`. */
  musicPlaying: string | null;
}

class GameVariablesImpl implements GameVariables {
  private store = new Map<string, string>();

  get(key: string): string | undefined {
    return this.store.get(key);
  }

  set(key: string, value: string): void {
    this.store.set(key, value);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  remove(key: string): void {
    this.store.delete(key);
  }

  toRecord(): Record<string, string> {
    return Object.fromEntries(this.store);
  }
}

function createSession(): GameSession {
  return {
    player: {
      name: "Red",
      gender: null,
      template: "adventurer",
      monsters: [],
      inventory: createInventory(),
      money: 500,
      gameVariables: new GameVariablesImpl(),
      darkPower: MAX_DARK_POWER,
      steps: 0,
      stepTrackers: {},
    },
    playtime: 0,
    skillStates: {},
    skillEncounter: 0,
    monsterRegistry: createMonsterRegistry(),
    battleResults: [],
    npcParties: new Map(),
    npcBags: new Map(),
    shopStock: {},
    seenTowns: [],
    contacts: [],
    bank: 0,
    missions: [],
    bills: {},
    environment: "grass",
    inside: false,
    locationType: "",
    mapKey: "",
    mapMeta: null,
    kennels: { [SHELTER]: { monsters: [], visible: true } },
    musicPlaying: null,
    playerBubble: undefined,
  };
}

export const session: GameSession = createSession();

/** The player's items at the PC, as a name for `bagOf`. So the version before this one keeps them. */
export const LOCKER = "Locker";

/** The items of the player, of the NPC with this slug, or in the `LOCKER`. */
export function bagOf(from: GameSession, character: string): Inventory {
  if (character === "player") return from.player.inventory;
  const bag = from.npcBags.get(character) ?? createInventory();
  from.npcBags.set(character, bag);
  return bag;
}

/** Give the player a monster. It goes to the shelter if the party is full. */
export function giveMonster(to: GameSession, monster: Monster): void {
  if (to.player.monsters.length < PARTY_LIMIT) to.player.monsters.push(monster);
  else storeMonster(to.kennels, monster);
  markCaught(to.monsterRegistry, monster.slug);
}

/**
 * Reset the live `session` object back to a fresh-boot state. Mutates the
 * exported singleton in place so any module-scoped references keep working.
 * Used by `resetGame()` when the player chooses "New Game" from the title
 * screen and we need to wipe stale state from a previous run.
 */
export function resetSession(): void {
  const fresh = createSession();
  Object.assign(session, fresh);
}
