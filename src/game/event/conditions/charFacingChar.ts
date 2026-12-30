import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { neighbor } from "../../world/collision";

class CharFacingCharCondition implements EventCondition {
  type = "char_facing_char";
  private npcSlug: string;

  constructor(args: string[]) {
    // args: ["player", "npc_slug"] — first is always player for now
    this.npcSlug = args[1] ?? args[0];
  }

  test(ctx: EventContext): boolean {
    const npc = ctx.npcs.get(this.npcSlug);
    if (!npc) return false;

    const { tileX, tileY, facing } = ctx.player;
    const next = neighbor({ x: tileX, y: tileY }, facing);
    return npc.tileX === next.x && npc.tileY === next.y;
  }
}

registerCondition("char_facing_char", (args) => new CharFacingCharCondition(args));
