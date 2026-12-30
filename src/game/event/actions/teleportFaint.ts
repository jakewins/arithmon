import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { wakePlace } from "../lostBattle";

/**
 * `teleport_faint <character>[,<healing>]`: to the place that `set_teleport_faint` stored.
 *
 * As upstream, it heals only on the map of that place. The event "Teleport Faint" runs again there, while the
 * screen is still black. In a clinic it does not run, so the nurse has to heal.
 */
class TeleportFaintAction implements EventAction {
  type = "teleport_faint";
  done = false;

  private isHealing: boolean;

  constructor(args: string[]) {
    this.isHealing = args[1] === "true";
  }

  start({ session, player, controls }: EventContext): void {
    this.done = true;
    const { mapKey, tileX, tileY } = wakePlace(session);
    const isThere = session.mapKey === mapKey;
    if (isThere && this.isHealing) {
      for (const monster of session.player.monsters) {
        monster.currentHp = monster.maxHp;
        monster.status = null;
      }
    }
    // Upstream's second journey to the same tile cannot be seen.
    if (isThere && player.tileX === tileX && player.tileY === tileY) return;
    controls.pendingTeleport ??= { mapKey, tileX, tileY, duration: 0.3, facing: player.facing };
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("teleport_faint", (args) => new TeleportFaintAction(args));
