import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

const TILE_SIZE = 16;

/** Keep the player's tile in the center. The sprite is 2 tiles high, so its middle is 8 px up. */
export function followPlayer(
  camera: Phaser.Cameras.Scene2D.Camera,
  player: Phaser.GameObjects.Sprite,
): void {
  camera.startFollow(player, true, 1, 1, 0, -TILE_SIZE / 2);
}

class CameraPositionAction implements EventAction {
  type = "camera_position";
  done = false;

  private targetX: number | null;
  private targetY: number | null;

  constructor(args: string[]) {
    if (args.length === 0 || args[0] === "") {
      this.targetX = null;
      this.targetY = null;
    } else {
      this.targetX = Number(args[0]);
      this.targetY = Number(args[1]);
    }
  }

  start(ctx: EventContext): void {
    const cam = ctx.scene.cameras.main;

    if (this.targetX === null) {
      // Reset to follow player
      const player = (ctx.scene as unknown as Record<string, Phaser.GameObjects.Sprite>).player;
      if (player) {
        followPlayer(cam, player);
      }
    } else {
      const { width, height } = ctx.collision ?? { width: 0, height: 0 };
      const [x, y] = [this.targetX, this.targetY!];
      if (x < 0 || y < 0 || x >= width || y >= height) {
        console.error(`camera_position: ${x},${y} is outside the map`);
        this.done = true;
        return;
      }
      cam.stopFollow();
      cam.centerOn(
        this.targetX * TILE_SIZE + TILE_SIZE / 2,
        this.targetY! * TILE_SIZE + TILE_SIZE / 2,
      );
    }

    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("camera_position", (args) => new CameraPositionAction(args));
