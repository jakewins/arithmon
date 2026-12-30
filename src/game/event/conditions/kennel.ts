import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";

class KennelCondition implements EventCondition {
  type = "kennel";
  private kennelName: string;
  private check: string;

  constructor(args: string[]) {
    // Format: player,kennel_name,exist|visible|hidden
    this.kennelName = args[1] ?? "Kennel";
    this.check = args[2] ?? "exist";
  }

  test(ctx: EventContext): boolean {
    const kennel = ctx.session.kennels[this.kennelName];
    if (!kennel) return false;
    if (this.check === "visible") return kennel.visible;
    if (this.check === "hidden") return !kennel.visible;
    return this.check === "exist";
  }
}

registerCondition("kennel", (args) => new KennelCondition(args));
