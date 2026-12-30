import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { TINT_DEPTH } from "../../world/drawOrder";

/** Key used to store the overlay rectangle on the scene for later removal. */
const OVERLAY_KEY = "__layerOverlay";

class SetLayerAction implements EventAction {
  type = "set_layer";
  done = false;

  private rgba: { r: number; g: number; b: number; a: number } | null;

  constructor(args: string[]) {
    if (args.length === 0 || args[0] === "") {
      this.rgba = null; // clear overlay
    } else {
      const parts = args[0].split(":");
      this.rgba = {
        r: Number(parts[0]),
        g: Number(parts[1]),
        b: Number(parts[2]),
        a: Number(parts[3]),
      };
    }
  }

  start(ctx: EventContext): void {
    const scene = ctx.scene as unknown as Record<string, unknown>;

    // Remove existing overlay if any
    const existing = scene[OVERLAY_KEY] as Phaser.GameObjects.Rectangle | undefined;
    if (existing) {
      existing.destroy();
      delete scene[OVERLAY_KEY];
    }

    if (this.rgba) {
      const cam = ctx.scene.cameras.main;
      // Same packing as Phaser's Display.Color.GetColor — imported inline
      // so the action module doesn't pull Phaser at load time (it gets imported
      // by the vitest-running event engine, where Phaser's init touches
      // `window` and crashes in node).
      const color = (this.rgba.r << 16) | (this.rgba.g << 8) | this.rgba.b;
      const overlay = ctx.scene.add
        .rectangle(0, 0, cam.width, cam.height, color, this.rgba.a / 255)
        .setOrigin(0, 0)
        .setDepth(TINT_DEPTH)
        .setScrollFactor(0);

      scene[OVERLAY_KEY] = overlay;
      // The scene object lives on when the map changes, so check_world must not see an old tint.
      overlay.once("destroy", () => delete scene[OVERLAY_KEY]);
    }

    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_layer", (args) => new SetLayerAction(args));
