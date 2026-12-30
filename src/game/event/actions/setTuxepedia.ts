import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { MONSTERS } from "../../data/monsters";
import { markCaught, markSeen } from "../../model/monsterRegistry";

/** Syntax: set_tuxepedia player,monster,seen|caught. Only the player has a tuxepedia here. */
class SetTuxepediaAction implements EventAction {
  type = "set_tuxepedia";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.done = true;
    const [character, monster, label] = this.args;
    if (character !== "player" || !MONSTERS[monster]) {
      console.warn(`set_tuxepedia: cannot set "${this.args.join()}"`);
    } else if (label === "caught") {
      markCaught(ctx.session.monsterRegistry, monster);
    } else if (label === "seen") {
      markSeen(ctx.session.monsterRegistry, monster);
    } else {
      console.warn(`set_tuxepedia: unknown label "${label}"`);
    }
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("set_tuxepedia", (args) => new SetTuxepediaAction(args));
