import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `set_party_status player`: writes the health that the whole party lacks, for the nurse's bill. */
class SetPartyStatusAction implements EventAction {
  type = "set_party_status";
  done = false;

  start({ session, variables }: EventContext): void {
    const lost = session.player.monsters.reduce((sum, m) => sum + m.maxHp - m.currentHp, 0);
    variables.set("party_lost_hp", String(lost));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_party_status", () => new SetPartyStatusAction());
