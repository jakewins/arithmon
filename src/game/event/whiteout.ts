import type { FaintTeleport, GameSession } from "../session";
import type { EventEngine } from "./engine";

/** Where every new game wakes until a healing place is used. Old saves can lack a place. */
const FIRST_PLACE: FaintTeleport = { mapKey: "spyder_bedroom", tileX: 3, tileY: 4 };

/**
 * Upstream's event "Teleport Faint" in `spyder.yaml`: is char_defeated player, not location_type clinic,
 * is current_state WorldState. Test it on each frame before the events run, so that an event whose battle
 * was lost does not go on as if it was won. Upstream lets it go on during the fade, and gives rewards after a
 * loss; we do not copy that. Under a lock the event does go on, and may heal the party itself.
 */
export function mustWhiteOut(session: GameSession, engine: EventEngine): boolean {
  const { monsters } = session.player;
  const isDefeated = monsters.length > 0 && monsters.every((m) => m.fainted);
  return isDefeated && session.locationType !== "clinic" && engine.isWorldOnTop;
}

/** Heal the party, health and statuses. Nothing is lost. Returns where the player wakes. */
export function whiteOut(session: GameSession): FaintTeleport {
  for (const monster of session.player.monsters) {
    monster.currentHp = monster.maxHp;
    monster.status = [];
  }
  return session.faintTeleport ?? FIRST_PLACE;
}
