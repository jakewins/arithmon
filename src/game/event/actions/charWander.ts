import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { newWander, type Wander } from "../../world/wander";

/**
 * Tuxemon syntax: char_wander <character>[,seconds][,left,top,right,bottom]
 *
 * As upstream, the box counts only with all four numbers, and 0 seconds means the default of 1.
 */
class CharWanderAction implements EventAction {
  type = "char_wander";
  done = false;

  private slug: string;
  private every?: number;
  private box: Wander["box"];

  constructor(args: string[]) {
    const [slug, every, left, top, right, bottom] = args;
    this.slug = slug;
    this.every = Number(every) || undefined;
    if (bottom) {
      this.box = {
        from: { x: Number(left), y: Number(top) },
        to: { x: Number(right), y: Number(bottom) },
      };
    }
  }

  start(ctx: EventContext): void {
    const npc = ctx.npcs.get(this.slug);
    if (npc) npc.wander = newWander(this.every, this.box);
    else console.error(`char_wander: "${this.slug}" is not on the map`);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("char_wander", (args) => new CharWanderAction(args));
