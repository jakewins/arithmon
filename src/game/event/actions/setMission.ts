import { giveMissions } from "../../mission";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/**
 * set_mission player: gives each mission whose condition is met. One that the player has stays as it is.
 * Upstream never gives one, so there no player sees a mission.
 */
class SetMissionAction implements EventAction {
  type = "set_mission";
  done = false;

  start({ session }: EventContext): void {
    giveMissions(session);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_mission", () => new SetMissionAction());
