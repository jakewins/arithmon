import type { Scene } from "phaser";
import { getNpc, npcHasFacings, npcsInEvents } from "../data/npcs";
import { loadEventsFromYaml } from "./loader";
import type { Direction } from "./types";

const FACING_ROWS: ReadonlyArray<[Direction, number]> = [
  ["down", 0],
  ["left", 1],
  ["right", 2],
  ["up", 3],
];

/** Animations are shared by all scenes, so this makes each one only once. */
export function createWalkAnims(scene: Scene, keyPrefix: string, textureKey: string): void {
  for (const [dir, row] of FACING_ROWS) {
    const key = `${keyPrefix}-${dir}`;
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: [0, 1, 2, 1].map((column) => ({ key: textureKey, frame: row * 3 + column })),
      frameRate: 8,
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
      scene.load.once(`filecomplete-spritesheet-${sheet}`, () =>
        createWalkAnims(scene, `npc-walk-${sheet}`, sheet),
      );
    } else {
      scene.load.image(sheet, path);
    }
  }
}

/** Call in preload(), after the events files are queued: loads art for this map's characters only. */
export function preloadMapCharacters(scene: Scene, mapKey: string): void {
  const eventsKey = `events-${mapKey}`;
  const queue = (yaml: string) => queueCharacterArt(scene, npcsInEvents(loadEventsFromYaml(yaml)));
  const loaded = scene.cache.text.get(eventsKey) as string | undefined;
  if (loaded) queue(loaded);
  else {
    scene.load.once(`filecomplete-text-${eventsKey}`, (_key: string, _type: string, yaml: string) =>
      queue(yaml),
    );
  }
}

/** Loads the art of one character while the scene runs. */
export function loadCharacterArt(scene: Scene, slug: string): Promise<void> {
  queueCharacterArt(scene, [slug]);
  if (scene.load.list.size === 0) return Promise.resolve();
  return new Promise((resolve) => {
    scene.load.once("complete", () => resolve());
    scene.load.start();
  });
}
