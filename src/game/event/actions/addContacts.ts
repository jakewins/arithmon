import { MAX_STRENGTH } from "../../contacts";
import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `add_contacts player,<character>[,<relation>][,<strength>]`: for the phone. One that is there stays as it is. */
class AddContactsAction implements EventAction {
  type = "add_contacts";
  done = false;

  constructor(private args: string[]) {}

  start({ session: { contacts, player } }: EventContext): void {
    this.done = true;
    const [character, slug, relation = "unknown", strength = "50"] = this.args;
    if (character !== "player") {
      console.warn(`add_contacts: only the player has a phone, not ${character}`);
      return;
    }
    if (contacts.some((contact) => contact.slug === slug)) return;
    contacts.push({
      slug,
      relation,
      strength: Math.min(MAX_STRENGTH, Number(strength)),
      steps: player.steps,
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("add_contacts", (args) => new AddContactsAction(args));
