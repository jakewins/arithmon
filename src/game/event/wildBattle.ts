import { debugBridge } from "../debug";
import type { Monster } from "../model/Monster";
import { session } from "../session";
import { battleEnvironment } from "../world/water";
import type { EventContext } from "./types";

/** Opens the battle above the map. Calls `onEnd` when it is over, however it ended. */
export function startWildBattle(
  { scene: { scene } }: EventContext,
  lead: Monster,
  enemyMonster: Monster,
  onEnd: () => void,
): void {
  debugBridge.emit("encounter_started", { monster: enemyMonster.slug, level: enemyMonster.level });
  scene.pause();
  scene.launch("CombatScene", {
    playerMonster: lead,
    enemyMonster,
    party: session.player.monsters,
    inventory: session.player.inventory,
    environment: battleEnvironment(session),
  });
  scene.get("CombatScene").events.once("shutdown", onEnd);
}
