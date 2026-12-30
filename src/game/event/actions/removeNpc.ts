import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

class RemoveNpcAction implements EventAction {
  type = "remove_npc";
  done = false;

  private slug: string;

  constructor(args: string[]) {
    this.slug = args[0];
  }

  start(ctx: EventContext): void {
    this.done = true;
    // The map is fading out and its characters go with it. Upstream removes this one already now,
    // so that it vanishes or stands somewhere else before the screen is dark.
    if (ctx.controls.pendingTeleport) return;
    const npc = ctx.npcs.get(this.slug);
    if (npc) {
      npc.sprite.destroy();
      ctx.npcs.delete(this.slug);
    }
  }

  update(): void {
    // single-frame
  }

  cleanup(): void {
    // nothing
  }
}

registerAction("remove_npc", (args) => new RemoveNpcAction(args));
