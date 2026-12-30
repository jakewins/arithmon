import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { ITEMS } from "../../data/items";
import { addItem, removeItem } from "../../item/inventory";
import { bagOf } from "../../session";

/** Syntax: add_item item[,quantity][,character]. The item can be a variable that holds one. */
class AddItemAction implements EventAction {
  type = "add_item";
  done = false;

  private item: string;
  private quantity: number;
  private character: string;

  constructor(args: string[]) {
    this.item = args[0];
    this.quantity = args[1] ? Number(args[1]) : 1;
    this.character = args[2] || "player";
  }

  start(ctx: EventContext): void {
    this.done = true;
    const slug = this.item in ITEMS ? this.item : ctx.variables.get(this.item);
    if (!slug || !(slug in ITEMS)) {
      console.warn(`add_item: unknown item "${slug ?? this.item}"`);
      return;
    }
    const bag = bagOf(ctx.session, this.character);
    if (this.quantity > 0) addItem(bag, slug, this.quantity);
    // Takes nothing if the character has fewer, as upstream.
    else if (this.quantity < 0) removeItem(bag, slug, -this.quantity);
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("add_item", (args) => new AddItemAction(args));
