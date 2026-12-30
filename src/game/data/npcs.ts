import type { EventDef } from "../event/types";
import campaignNpcs from "./npcs.json";

/** The lines `char_talk` can show, by upstream's field name. Each value is a key for `t()`. */
export interface NpcSpeech {
  greeting?: string;
  idle?: string;
  farewell?: string;
  pre_battle?: string;
  post_battle_win?: string;
  post_battle_lose?: string;
  post_battle_draw?: string;
}

/** A character. Its name is `t(slug)`, as upstream. */
export interface NpcDef {
  /** Picture on the map: `sprites/<name>.png`, 3 columns by 4 rows of 16x32. */
  spritesheet: string;
  /**
   * Picture in battle: `sprites/trainers/<name>.png`, back and front, 64x64 each. Absent if upstream
   * does not say who made it (`WITHHELD` in scripts/generate-npcs.ts).
   */
  combatSheet?: string;
  /** The map picture is one image of any size, without facings. */
  staticProp?: boolean;
  speech?: NpcSpeech;
}

/** Characters of our stand-in maps. Upstream has none of them: remove each with its map. */
const STAND_IN_NPCS: Record<string, NpcDef> = {
  spyder_healing_center_nurse: { spritesheet: "shopassistant" },
  spyder_route4_hiker: { spritesheet: "beachcomber" },
  spyder_timber_nurse: { spritesheet: "shopassistant" },
  spyder_timber_shopkeeper: { spritesheet: "shopkeeper" },
  spyder_timber_beaverbrook: { spritesheet: "homemaker" },
  spyder_leather_nurse: { spritesheet: "shopassistant" },
  spyder_leather_chad: { spritesheet: "tennisplayer_green" },
  spyder_leather_brad: { spritesheet: "tennisplayer_fiery" },
  spyder_leather_guide: { spritesheet: "picnicker" },
  spyder_flower_nurse: { spritesheet: "shopassistant" },
  spyder_flower_petkeeper: { spritesheet: "florist" },
  spyder_flower_shopkeeper: { spritesheet: "shopkeeper" },
  spyder_flower_soldier: { spritesheet: "maniac" },
  spyder_flower_scientist: { spritesheet: "magician" },
  spyder_candy_nurse: { spritesheet: "shopassistant" },
  spyder_candy_captain: { spritesheet: "beachcomber" },
  spyder_candy_innkeeper: { spritesheet: "homemaker" },
  spyder_candy_barista: { spritesheet: "florist" },
  spyder_nimrod_enforcer: { spritesheet: "tennisplayer_fiery" },
};

/** npcs.json holds the campaign's characters. scripts/generate-npcs.ts writes it: do not edit. */
const NPC_REGISTRY: Record<string, NpcDef> = { ...campaignNpcs, ...STAND_IN_NPCS };

export function getNpc(slug: string): NpcDef | undefined {
  return NPC_REGISTRY[slug];
}

export function allNpcs(): string[] {
  return Object.keys(NPC_REGISTRY);
}

/** False for objects with one picture, and for characters we do not know. */
export function npcHasFacings(slug: string): boolean {
  const npc = getNpc(slug);
  return npc !== undefined && !npc.staticProp;
}

/** Lets QA scripts give any character any walking sprite. */
export function setNpcSprite(slug: string, spritesheet: string): void {
  NPC_REGISTRY[slug] = { ...NPC_REGISTRY[slug], spritesheet };
}

/** The characters that these events show in a full-screen picture. */
export function npcsInPictures(events: EventDef[]): string[] {
  const actions = events.flatMap((e) => e.actions).filter(({ type }) => type === "change_bg_char");
  return [...new Set(actions.flatMap(({ args }) => args[1] ?? []))];
}

/** The characters that these events can put on the screen. */
export function npcsInEvents(events: EventDef[]): string[] {
  const slugs = events.flatMap((e) =>
    e.actions.flatMap(({ type, args }) => {
      if (type === "create_npc") return [args[0]];
      if (type === "change_bg_char" && args[1]) return [args[1]];
      return [];
    }),
  );
  return [...new Set(slugs)];
}

/**
 * Player sprite templates available for selection via set_template.
 * Each entry is both the Phaser texture key and the filename (without .png).
 */
export const PLAYER_SPRITE_TEMPLATES = [
  "adventurer",
  "adventurerblack",
  "brownheroine_brown",
  "enbyasian",
  "heroine",
  "penguin",
];
