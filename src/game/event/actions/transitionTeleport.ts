import type { EventAction, EventContext, EventDef, Turnaround } from "../types";
import { registerAction } from "../registry";
import { debugBridge } from "../../debug";
import { toMapKey } from "../../data/maps";
import { OPPOSITE, canStep, neighbor } from "../../world/collision";
import { restTile } from "../../world/walker";

/** An event with more than these tells a story. Turning back would leave that half done. */
const DOOR_ACTIONS = ["transition_teleport", "char_face", "play_sound"];

/**
 * `transition_teleport player,<map>.tmx,<tileX>,<tileY>,<duration>`
 *
 * As upstream, the action only asks for the map change (`ctx.controls.pendingTeleport`) and ends,
 * so the event's next actions run during the fade. During a fade another teleport does nothing.
 */
class TransitionTeleportAction implements EventAction {
  type = "transition_teleport";
  done = false;

  private mapKey: string;
  private tileX: number;
  private tileY: number;
  private duration: number;

  constructor(args: string[]) {
    // args[0] is the target — only "player" is supported, matching Tuxemon.
    this.mapKey = toMapKey(args[1] ?? "");
    this.tileX = parseInt(args[2] ?? "0", 10) || 0;
    this.tileY = parseInt(args[3] ?? "0", 10) || 0;
    this.duration = parseFloat(args[4] ?? "0.3") || 0.3;
  }

  start(ctx: EventContext, event?: EventDef): void {
    if (ctx.controls.pendingTeleport) {
      this.done = true;
      return;
    }
    debugBridge.emit("teleport", { map: this.mapKey, x: this.tileX, y: this.tileY });
    const isDoor = event?.actions.every(({ type }) => DOOR_ACTIONS.includes(type));
    ctx.controls.pendingTeleport = {
      mapKey: this.mapKey,
      tileX: this.tileX,
      tileY: this.tileY,
      duration: this.duration,
      facing: ctx.player.facing,
      goBack: isDoor ? turnaround(ctx) : undefined,
    };
    this.done = true;
  }

  update(): void {}

  cleanup(): void {}
}

function turnaround({ player, collision }: EventContext): Turnaround {
  const here = restTile(player);
  const facing = OPPOSITE[player.facing];
  const tile = collision && canStep(collision, here, facing) ? neighbor(here, facing) : here;
  return { tileX: tile.x, tileY: tile.y, facing };
}

registerAction("transition_teleport", (args) => new TransitionTeleportAction(args));
