import type { EventAction, EventContext, EventDef, Turnaround } from "../types";
import { createAction, registerAction } from "../registry";
import { debugBridge } from "../../debug";
import { isKnownMap, toMapKey } from "../../data/maps";
import { DIRECTIONS, OPPOSITE, canStep, neighbor } from "../../world/collision";
import { restTile, startStep } from "../../world/walker";
import { isShutDoor } from "../../world/water";

/** Upstream has each map. We do not yet, and a door must not do nothing without a word. */
const CLOSED_TEXT = "This way is not open yet.";

/** An event with more than these tells a story. Turning back would leave that half done. */
const DOOR_ACTIONS = ["transition_teleport", "char_face", "play_sound"];

/**
 * `transition_teleport player,<map>.tmx,<tileX>,<tileY>,<duration>`
 *
 * As upstream, the action only asks for the map change (`ctx.controls.pendingTeleport`) and ends,
 * so the event's next actions run during the fade. During a fade another teleport does nothing.
 *
 * At a map that we lack or that is not ready (`isShutDoor`), the player gets a message and takes a step back.
 */
class TransitionTeleportAction implements EventAction {
  type = "transition_teleport";
  screen?: string;
  done = false;

  private mapKey: string;
  private tileX: number;
  private tileY: number;
  private duration: number;
  private message?: EventAction;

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
    const { collision, player } = ctx;
    const from = ctx.session.mapKey;
    const isShut = !!collision && isShutDoor(collision, restTile(player), from, this.mapKey);
    if (isShut || !isKnownMap(this.mapKey)) {
      if (!isShut) console.warn(`transition_teleport: there is no map "${this.mapKey}"`);
      this.message = createAction("dialog", [CLOSED_TEXT]);
      this.screen = this.message.screen;
      this.message.start(ctx);
      return;
    }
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

  update(ctx: EventContext, dt: number): void {
    if (!this.message) return;
    if (!this.message.done) {
      this.message.update(ctx, dt);
      if (this.message.done) stepBack(ctx);
    }
    // Wait for the end of the step. Until then the player can still count as on the door.
    this.done = this.message.done && !ctx.player.step;
  }

  cleanup(ctx: EventContext): void {
    this.message?.cleanup(ctx);
  }
}

/** Off the door, or it would open the message again. Sideways if someone stands behind the player. */
function stepBack({ collision, player, npcs }: EventContext): void {
  if (!collision) return;
  const surroundings = { collision, walkers: [player, ...npcs.values()] };
  const directions = [OPPOSITE[player.facing], ...DIRECTIONS];
  directions.some((dir) => startStep(surroundings, player, dir));
}

function turnaround({ player, collision }: EventContext): Turnaround {
  const here = restTile(player);
  const facing = OPPOSITE[player.facing];
  const tile = collision && canStep(collision, here, facing) ? neighbor(here, facing) : here;
  return { tileX: tile.x, tileY: tile.y, facing };
}

registerAction("transition_teleport", (args) => new TransitionTeleportAction(args));
