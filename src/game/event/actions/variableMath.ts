import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** A number, or the value of the variable with this name. 0 for a variable that is not set. */
function numberOrVariable({ variables }: EventContext, text: string): number {
  const value = Number(text);
  return Number.isNaN(value) ? Number(variables.get(text) ?? 0) : value;
}

function compute(a: number, operator: string, b: number): number {
  switch (operator) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return a / b;
    case "=":
      return b;
    default:
      throw new Error(`variable_math does not know "${operator}"`);
  }
}

/** `variable_math <variable>,<operator>,<number or variable>[,<result>]`. Without a result it changes the first. */
class VariableMathAction implements EventAction {
  type = "variable_math";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [name, operator, operand, result = name] = this.args;
    const value = compute(numberOrVariable(ctx, name), operator, numberOrVariable(ctx, operand));
    ctx.variables.set(result, String(value));
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("variable_math", (args) => new VariableMathAction(args));
