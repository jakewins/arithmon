import type { Scene } from "phaser";
import { allNpcs, getNpc, npcHasFacings, npcsInEvents, npcsInPictures } from "../data/npcs";
import type { Direction, EventDef } from "./types";
import { WALK_SPEED } from "../world/walker";

const FACING_ROWS: ReadonlyArray<[Direction, number]> = [
  ["down", 0],
  ["left", 1],
  ["right", 2],
  ["up", 3],
];

/** As upstream: each frame shows for 2/3 of the time that a tile takes. */
const WALK_FRAME_RATE = WALK_SPEED * 1.5;

/** Seconds that an action waits for a picture. After that the picture still appears when it arrives. */
export const ART_WAIT = 1;

/** Animations are shared by all scenes, so this makes each one only once. */
export function createWalkAnims(scene: Scene, keyPrefix: string, textureKey: string): void {
  for (const [dir, row] of FACING_ROWS) {
    const key = `${keyPrefix}-${dir}`;
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: [0, 1, 2, 1].map((column) => ({ key: textureKey, frame: row * 3 + column })),
      frameRate: WALK_FRAME_RATE,
      repeat: -1,
    });
  }
}

/** A picture and the texture it becomes. */
export interface ArtFile {
  texture: string;
  path: string;
  /** For a sheet of pictures. */
  frame?: { frameWidth: number; frameHeight: number };
}

/** A character's picture on the map. */
function mapArt(slug: string): ArtFile | undefined {
  const sheet = getNpc(slug)?.spritesheet;
  if (!sheet) return undefined;
  const frame = npcHasFacings(slug) ? { frameWidth: 16, frameHeight: 32 } : undefined;
  return { texture: sheet, path: `assets/sprites/${sheet}.png`, frame };
}

/** The key of a character's battle picture: the back, then the front. Undefined if we have none. */
export function battleTexture(slug: string): string | undefined {
  const sheet = getNpc(slug)?.combatSheet;
  return sheet && `trainer-${sheet}`;
}

function battleArt(slug: string): ArtFile | undefined {
  const texture = battleTexture(slug);
  if (!texture) return undefined;
  const path = `assets/sprites/trainers/${getNpc(slug)!.combatSheet}.png`;
  return { texture, path, frame: { frameWidth: 64, frameHeight: 64 } };
}

/** The front of a character who fights. If we have no battle picture, it is the one on the map. */
export function fighterArt(slug: string): ArtFile | undefined {
  return battleArt(slug) ?? fighterArtFromBehind(slug);
}

export function fighterArtFromBehind(slug: string): ArtFile | undefined {
  return npcHasFacings(slug) ? mapArt(slug) : undefined;
}

/** The player's map picture with this look. */
export function lookArt(look: string): ArtFile {
  const frame = { frameWidth: 16, frameHeight: 32 };
  return { texture: look, path: `assets/sprites/${look}.png`, frame };
}

/** Every character picture of the game, once. */
export function allCharacterArt(): ArtFile[] {
  const slugs = allNpcs();
  const files = [...slugs.map(mapArt), ...slugs.map(battleArt)].filter(
    (file) => file !== undefined,
  );
  return [...new Map(files.map((file) => [file.texture, file])).values()];
}

/** The pictures of the characters that these events show. */
export function characterArtOf(events: EventDef[]): ArtFile[] {
  return [...npcsInEvents(events).map(mapArt), ...npcsInPictures(events).map(battleArt)].filter(
    (file) => file !== undefined,
  );
}

/** Adds a picture to the scene's loader, if not loaded before. */
export function queueArt(scene: Scene, file: ArtFile | undefined): void {
  if (!file || scene.textures.exists(file.texture)) return;
  if (file.frame) scene.load.spritesheet(file.texture, file.path, file.frame);
  else scene.load.image(file.texture, file.path);
}

export function hasCharacterArt(scene: Scene, slug: string): boolean {
  const sheet = getNpc(slug)?.spritesheet;
  return sheet !== undefined && scene.textures.exists(sheet);
}

/** Loads one character's map picture while the scene runs. False if there is none to be had. */
export function loadCharacterArt(scene: Scene, slug: string): Promise<boolean> {
  const sheet = getNpc(slug)?.spritesheet;
  if (!sheet || hasCharacterArt(scene, slug)) return Promise.resolve(sheet !== undefined);
  queueArt(scene, mapArt(slug));
  return new Promise((resolve) => {
    const finish = () => resolve(hasCharacterArt(scene, slug));
    const type = npcHasFacings(slug) ? "spritesheet" : "image";
    scene.load.once(`filecomplete-${type}-${sheet}`, finish);
    // A file that fails has no event of its own that covers each cause.
    scene.load.once("complete", finish);
    scene.load.start();
  });
}

/** Loads one character's battle picture while the scene runs. */
export function loadBattleArt(scene: Scene, slug: string): Promise<void> {
  queueArt(scene, battleArt(slug));
  return new Promise((resolve) => {
    scene.load.once(`filecomplete-spritesheet-${battleTexture(slug)}`, () => resolve());
    // As in loadCharacterArt, for a file that fails.
    scene.load.once("complete", () => resolve());
    scene.load.start();
  });
}
