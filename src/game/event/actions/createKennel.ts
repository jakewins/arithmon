import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { createKennel } from "../../model/kennels";
import { isFlagSet } from "./flag";

class CreateKennelAction implements EventAction {
  type = "create_kennel";
  done = false;
  private kennelName: string;
  private isHidden: boolean;
  private limit?: number;

  constructor(args: string[]) {
    // Format: player,kennel_name[,hidden][,limit]
    this.kennelName = args[1];
    this.isHidden = isFlagSet(args[2]);
    this.limit = args[3] ? Number(args[3]) : undefined;
  }

  start(ctx: EventContext): void {
    createKennel(ctx.session.kennels, this.kennelName, !this.isHidden, this.limit);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("create_kennel", (args) => new CreateKennelAction(args));
