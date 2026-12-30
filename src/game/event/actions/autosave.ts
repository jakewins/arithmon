import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { AUTOSAVE_SLOT, saveGame } from "../../save";

/** Saves to a slot of its own, without a message. The spyder campaign does not use it. */
class AutosaveAction implements EventAction {
  type = "autosave";
  done = false;

  start({ session, player }: EventContext): void {
    const { tileX, tileY, facing } = player;
    const saved = saveGame(AUTOSAVE_SLOT, { mapKey: session.mapKey, tileX, tileY, facing });
    if (!saved) console.warn("The autosave failed.");
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("autosave", () => new AutosaveAction());
