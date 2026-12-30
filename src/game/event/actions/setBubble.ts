import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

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

/** From the middle of a character's sprite, at the top of its tile, to the bottom of the bubble. */
const GAP = 3;
/** In front of the whole map, but behind the tint of `set_layer`. */
const DEPTH = 40;

export function preloadBubbles(scene: Phaser.Scene): void {
  for (const name of BUBBLES) {
    scene.load.image(`bubble-${name}`, `assets/ui/bubbles/${name}.png`);
  }
}

/** Shows a bubble that goes where the character goes. Returns a function that removes it. */
function showBubble(character: Phaser.GameObjects.Sprite, name: string): () => void {
  const { scene } = character;
  const bubble = scene.add.image(0, 0, `bubble-${name}`).setOrigin(0.5, 1).setDepth(DEPTH);
  const follow = () => bubble.setPosition(character.x, character.y - GAP);
  const remove = () => {
    scene.events.off("postupdate", follow);
    character.off("destroy", remove);
    bubble.destroy();
  };
  follow();
  scene.events.on("postupdate", follow);
  character.once("destroy", remove);
  return remove;
}

/** Removes the bubble of each character that has one. */
const bubbleRemovers = new WeakMap<Phaser.GameObjects.Sprite, () => void>();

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
    if (!this.bubble) return;
    if (!BUBBLES.includes(this.bubble)) {
      console.warn(`set_bubble: no picture for "${this.bubble}"`);
      return;
    }
    bubbleRemovers.set(character, showBubble(character, this.bubble));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_bubble", (args) => new SetBubbleAction(args));
