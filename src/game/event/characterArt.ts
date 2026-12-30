import type { Scene } from "phaser";
import { getNpc, npcHasFacings, npcsInEvents, npcsInPictures } from "../data/npcs";
import { loadEventsFromYaml } from "./loader";
import type { Direction } from "./types";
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

/** Adds the map pictures of these characters to the scene's loader, if not loaded before. */
function queueCharacterArt(scene: Scene, slugs: string[]): void {
  for (const slug of slugs) {
    const sheet = getNpc(slug)?.spritesheet;
    if (!sheet || scene.textures.exists(sheet)) continue;
    const path = `assets/sprites/${sheet}.png`;
    if (npcHasFacings(slug)) {
      scene.load.spritesheet(sheet, path, { frameWidth: 16, frameHeight: 32 });
    } else {
      scene.load.image(sheet, path);
    }
  }
}

/** The key of a character's battle picture: the back, then the front. Undefined if we have none. */
export function battleTexture(slug: string): string | undefined {
  const sheet = getNpc(slug)?.combatSheet;
  return sheet && `trainer-${sheet}`;
}

function queueBattleArt(scene: Scene, slug: string): void {
  const texture = battleTexture(slug);
  if (!texture || scene.textures.exists(texture)) return;
  const path = `assets/sprites/trainers/${getNpc(slug)!.combatSheet}.png`;
  scene.load.spritesheet(texture, path, { frameWidth: 64, frameHeight: 64 });
}

/** Call in preload(), after the events files are queued: loads art for this map's characters only. */
export function preloadMapCharacters(scene: Scene, mapKey: string): void {
  const eventsKey = `events-${mapKey}`;
  const queue = (yaml: string) => {
    const events = loadEventsFromYaml(yaml);
    queueCharacterArt(scene, npcsInEvents(events));
    for (const slug of npcsInPictures(events)) queueBattleArt(scene, slug);
  };
  const loaded = scene.cache.text.get(eventsKey) as string | undefined;
  if (loaded) queue(loaded);
  else {
    scene.load.once(`filecomplete-text-${eventsKey}`, (_key: string, _type: string, yaml: string) =>
      queue(yaml),
    );
  }
}

export function hasCharacterArt(scene: Scene, slug: string): boolean {
  const sheet = getNpc(slug)?.spritesheet;
  return sheet !== undefined && scene.textures.exists(sheet);
}

/** Loads one character's map picture while the scene runs. False if there is none to be had. */
export function loadCharacterArt(scene: Scene, slug: string): Promise<boolean> {
  const sheet = getNpc(slug)?.spritesheet;
  if (!sheet || hasCharacterArt(scene, slug)) return Promise.resolve(sheet !== undefined);
  queueCharacterArt(scene, [slug]);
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
  queueBattleArt(scene, slug);
  return new Promise((resolve) => {
    scene.load.once(`filecomplete-spritesheet-${battleTexture(slug)}`, () => resolve());
    // As in loadCharacterArt, for a file that fails.
    scene.load.once("complete", () => resolve());
    scene.load.start();
  });
}
