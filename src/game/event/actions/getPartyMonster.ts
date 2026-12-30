import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `get_party_monster [character]`: writes the ids of a party into `iid_slot_0`, `iid_slot_1` and so on. */
class GetPartyMonsterAction implements EventAction {
  type = "get_party_monster";
  done = false;

  private character: string;

  constructor(args: string[]) {
    this.character = args[0] || "player";
  }

  start({ session, variables }: EventContext): void {
    const party =
      this.character === "player"
        ? session.player.monsters
        : (session.npcParties.get(this.character) ?? []);
    party.forEach((monster, slot) => variables.set(`iid_slot_${slot}`, monster.id));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("get_party_monster", (args) => new GetPartyMonsterAction(args));
