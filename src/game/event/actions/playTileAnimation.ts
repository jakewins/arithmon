import { ANIMATION_DEPTH } from "../../world/drawOrder";
import { ART_WAIT } from "../characterArt";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

const TILE_SIZE = 16;

/** The size of a frame, from upstream's db/animation/tileset.yaml. The campaign has only this one. */
const FRAMES: Record<string, { frameWidth: number; frameHeight: number }> = {
  dragonbirth: { frameWidth: 48, frameHeight: 64 },
};

/**
 * play_tile_animation <x>,<y>,<animation>,<seconds for each frame>,<loop or noloop>
 *
 * The event goes on as soon as the animation starts. If its picture does not load, it goes on without.
 */
class PlayTileAnimationAction implements EventAction {
  type = "play_tile_animation";
  done = false;

  private waited = 0;

  constructor(private args: string[]) {
    if (!FRAMES[args[2]]) throw new Error(`play_tile_animation: unknown animation "${args[2]}"`);
  }

  start({ scene }: EventContext): void {
    const name = this.args[2];
    const texture = `animation-${name}`;
    const play = () => {
      if (this.done) return;
      this.done = true;
      if (scene.textures.exists(texture)) this.play(scene, texture);
    };
    if (scene.textures.exists(texture)) {
      play();
      return;
    }
    scene.load.spritesheet(texture, `assets/animations/tileset/${name}.png`, FRAMES[name]);
    scene.load.once(`filecomplete-spritesheet-${texture}`, play);
    // A file that fails has no event of its own that covers each cause.
    scene.load.once("complete", play);
    scene.load.start();
  }

  update(_ctx: EventContext, dt: number): void {
    this.waited += dt;
    if (this.waited >= ART_WAIT) this.done = true;
  }

  cleanup(): void {}

  private play(scene: Phaser.Scene, texture: string): void {
    const [x, y, , seconds, loop] = this.args;
    if (!scene.anims.exists(texture)) {
      const frames = scene.anims.generateFrameNumbers(texture);
      scene.anims.create({ key: texture, frames, frameRate: 1 / Number(seconds) });
    }
    // As a character: from the tile's left edge, and half its height above the tile.
    const sprite = scene.add.sprite(Number(x) * TILE_SIZE, Number(y) * TILE_SIZE, texture);
    sprite.setOrigin(0, 0.5).setDepth(ANIMATION_DEPTH);
    sprite.play({ key: texture, repeat: loop === "loop" ? -1 : 0 });
    sprite.once("animationcomplete", () => sprite.destroy());
  }
}

registerAction("play_tile_animation", (args) => new PlayTileAnimationAction(args));
