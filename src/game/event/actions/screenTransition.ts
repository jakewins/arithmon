import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

const DEFAULT_SECONDS = 0.3;

/**
 * Syntax: screen_transition [<seconds>[,<red:green:blue>]]
 *
 * The screen fades out for this time, then in again for the same time.
 */
class ScreenTransitionAction implements EventAction {
  type = "screen_transition";
  done = false;

  private seconds: number;
  private color: [number, number, number];
  private elapsed = 0;
  private isFadingIn = false;

  constructor(args: string[]) {
    this.seconds = args[0] ? Number(args[0]) : DEFAULT_SECONDS;
    const [red = 0, green = 0, blue = 0] = args[1]?.split(":").map(Number) ?? [];
    this.color = [red, green, blue];
  }

  start(ctx: EventContext): void {
    ctx.scene.cameras.main.fadeOut(this.seconds * 1000, ...this.color);
  }

  update(ctx: EventContext, dt: number): void {
    this.elapsed += dt;
    if (!this.isFadingIn && this.elapsed >= this.seconds) {
      this.isFadingIn = true;
      ctx.scene.cameras.main.fadeIn(this.seconds * 1000, ...this.color);
    }
    if (this.elapsed >= 2 * this.seconds) this.done = true;
  }

  cleanup(): void {}
}

registerAction("screen_transition", (args) => new ScreenTransitionAction(args));
