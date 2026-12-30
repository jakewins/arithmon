import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import type { Plague } from "../../model/plague";
import { partyOf } from "../monsterVariable";

/** `char_plague spyderbite,[infected|inoculated][,character]`: for the whole party. Without a condition it is healthy. */
class CharPlagueAction implements EventAction {
  type = "char_plague";
  done = false;
  private plague: Plague | null;
  private character: string;

  constructor([, condition, character]: string[]) {
    if (condition && condition !== "infected" && condition !== "inoculated") {
      throw new Error(`char_plague: no condition "${condition}"`);
    }
    this.plague = (condition as Plague) || null;
    this.character = character || "player";
  }

  start({ session }: EventContext): void {
    for (const monster of partyOf(session, this.character)) monster.plague = this.plague;
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("char_plague", (args) => new CharPlagueAction(args));
