import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { getItemCount } from "../../item/inventory";
import { bagOf } from "../../session";
import { compareNumbers } from "../compare";

/** Syntax: has_item character,item[,operator,quantity] */
class HasItemCondition implements EventCondition {
  type = "has_item";

  private character: string;
  private slug: string;
  private operator?: string;
  private quantity: number;

  constructor(args: string[]) {
    [this.character, this.slug, this.operator] = args;
    this.quantity = Number(args[3] ?? 0);
  }

  test(ctx: EventContext): boolean {
    const count = getItemCount(bagOf(ctx.session, this.character), this.slug);
    // Upstream says no for an item that is not there, whatever the comparison is.
    if (count === 0) return false;
    if (!this.operator || !this.quantity) return true;
    return compareNumbers(count, this.operator, this.quantity);
  }
}

registerCondition("has_item", (args) => new HasItemCondition(args));
