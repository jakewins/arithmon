import { debugBridge } from "../debug";
import type { CombatOutcome } from "../combat/machine";
import type { Monster } from "../model/Monster";
import { session } from "../session";
import { battleEnvironment } from "../world/water";
import type { EventContext } from "./types";

/** Opens the battle above the map. Calls `onEnd` when it is over. A catch is a win. */
export function startWildBattle(
  { scene: { scene } }: EventContext,
  lead: Monster,
  enemyMonster: Monster,
  onEnd: (outcome?: CombatOutcome) => void,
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
  const { events, data } = scene.get("CombatScene");
  events.once("shutdown", () => onEnd(data.get("outcome")));
}
