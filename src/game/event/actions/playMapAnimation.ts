import type { Scene } from "phaser";
import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { findWalker } from "../walkers";
import { restTile } from "../../world/walker";
import { sortByFeet } from "../../world/drawOrder";

const TILE = 16;
const LEAF_COLOR = "#8ed05e";
/**
 * Leaves that fly up around the player's feet: two pictures of one tile each. They are our own drawing,
 * because upstream names no artist for its grass.png. Each leaf is x, y, width and height.
 */
const LEAVES = [
  [
    [2, 11, 2, 1],
    [1, 12, 2, 1],
    [3, 6, 2, 2],
    [12, 12, 2, 1],
    [13, 11, 2, 1],
    [11, 6, 2, 2],
  ],
  [
    [0, 9, 2, 1],
    [1, 10, 2, 1],
    [1, 3, 2, 2],
    [2, 2, 2, 1],
    [14, 9, 2, 1],
    [13, 10, 2, 1],
    [13, 3, 2, 2],
    [12, 2, 2, 1],
  ],
];

/**
 * Tuxemon syntax: play_map_animation <animation>,<seconds per picture>,<loop|noloop>,<character>
 *
 * It plays once on the character's tile and stays there. The campaign has only `grass`.
 */
class PlayMapAnimationAction implements EventAction {
  type = "play_map_animation";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.done = true;
    const [animation, seconds, , character] = this.args;
    const walker = findWalker(ctx, character);
    if (animation !== "grass" || !walker) {
      console.warn(`play_map_animation: cannot play "${animation}" on "${character}"`);
      return;
    }
    const { x, y } = restTile(walker);
    playLeaves(ctx.scene, x * TILE, y * TILE, Number(seconds) * 1000);
  }

  update(): void {}
  cleanup(): void {}
}

function playLeaves(scene: Scene, x: number, y: number, frameMs: number): void {
  // A little higher than the player's feet, so that the player is in front.
  const sprite = scene.add.sprite(x, y - 0.1, leavesTexture(scene, 0)).setOrigin(0, 0);
  sortByFeet(sprite);
  scene.time.delayedCall(frameMs, () => sprite.setTexture(leavesTexture(scene, 1)));
  scene.time.delayedCall(LEAVES.length * frameMs, () => sprite.destroy());
}

function leavesTexture(scene: Scene, frame: number): string {
  const key = `grass-leaves-${frame}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, TILE, TILE)!;
  texture.context.fillStyle = LEAF_COLOR;
  for (const [x, y, w, h] of LEAVES[frame]) texture.context.fillRect(x, y, w, h);
  texture.refresh();
  return key;
}

registerAction("play_map_animation", (args) => new PlayMapAnimationAction(args));
