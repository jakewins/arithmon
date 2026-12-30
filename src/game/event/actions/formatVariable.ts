import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** `format_variable <variable>,int|float|-int|-float`. The minus turns the sign. */
class FormatVariableAction implements EventAction {
  type = "format_variable";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [name, format] = this.args;
    const value = ctx.variables.get(name);
    if (value !== undefined) {
      const number = Number(value) * (format.startsWith("-") ? -1 : 1);
      // String makes "0" of -0.
      ctx.variables.set(name, String(format.endsWith("int") ? Math.trunc(number) : number));
    }
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("format_variable", (args) => new FormatVariableAction(args));
