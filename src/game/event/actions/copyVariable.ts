import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `copy_variable <to>,<from>` */
class CopyVariableAction implements EventAction {
  type = "copy_variable";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [to, from] = this.args;
    const value = ctx.variables.get(from);
    if (value !== undefined) ctx.variables.set(to, value);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("copy_variable", (args) => new CopyVariableAction(args));
