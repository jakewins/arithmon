import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { onSceneEvent } from "../../sceneEvents";
import { session } from "../../session";

const BUBBLES = [
  "angry",
  "confused",
  "dots",
  "drop",
  "exclamation",
  "fireworks",
  "heart",
  "money",
  "note",
  "question",
  "sleep",
  "tuxeball",
];

/** From the top of the tile to the bottom of the bubble. */
const GAP = 3;
/** In front of the whole map, but behind the tint of `set_layer`. */
const DEPTH = 40;

export function preloadBubbles(scene: Phaser.Scene): void {
  for (const name of BUBBLES) {
    scene.load.image(`bubble-${name}`, `assets/ui/bubbles/${name}.png`);
  }
}

/** Keeps rounding errors of a position from giving the tile before. */
const EPSILON = 0.01;
const TILE_SIZE = 16;

/**
 * Shows a bubble on the tile of the character: as upstream, it jumps from tile to tile.
 * Returns a function that removes it.
 */
function showBubble(character: Phaser.GameObjects.Sprite, name: string): () => void {
  const { scene } = character;
  const bubble = scene.add.image(0, 0, `bubble-${name}`).setOrigin(0.5, 1).setDepth(DEPTH);
  const follow = () => {
    const tileX = Math.floor((character.x - TILE_SIZE / 2) / TILE_SIZE + EPSILON);
    const tileY = Math.floor(character.y / TILE_SIZE + EPSILON);
    bubble.setPosition((tileX + 0.5) * TILE_SIZE, tileY * TILE_SIZE - GAP);
  };
  const remove = () => {
    stopFollowing();
    character.off("destroy", remove);
    bubble.destroy();
  };
  follow();
  const stopFollowing = onSceneEvent(scene, "postupdate", follow);
  character.once("destroy", remove);
  return remove;
}

/** Removes the bubble of each character that has one. */
const bubbleRemovers = new WeakMap<Phaser.GameObjects.Sprite, () => void>();

/** On a new map the player still has the bubble of the last one, as upstream. */
export function restorePlayerBubble(player: Phaser.GameObjects.Sprite): void {
  if (session.playerBubble) bubbleRemovers.set(player, showBubble(player, session.playerBubble));
}

/** Syntax: set_bubble <player or character>[,<bubble>]. Without a bubble, it goes away. */
class SetBubbleAction implements EventAction {
  type = "set_bubble";
  done = false;

  private slug: string;
  private bubble?: string;

  constructor(args: string[]) {
    this.slug = args[0];
    this.bubble = args[1];
  }

  start(ctx: EventContext): void {
    this.done = true;
    const character =
      this.slug === "player"
        ? (ctx.scene as { player?: Phaser.GameObjects.Sprite }).player
        : ctx.npcs.get(this.slug)?.sprite;
    if (!character) {
      console.warn(`set_bubble: "${this.slug}" is not on the map`);
      return;
    }
    bubbleRemovers.get(character)?.();
    bubbleRemovers.delete(character);
    if (this.slug === "player") session.playerBubble = undefined;
    if (!this.bubble) return;
    if (!BUBBLES.includes(this.bubble)) {
      console.warn(`set_bubble: no picture for "${this.bubble}"`);
      return;
    }
    if (this.slug === "player") session.playerBubble = this.bubble;
    bubbleRemovers.set(character, showBubble(character, this.bubble));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_bubble", (args) => new SetBubbleAction(args));
