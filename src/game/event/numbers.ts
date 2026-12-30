import type { EventContext } from "./types";

/** A number, or the value of the variable with this name. 0 for a variable that is not set. */
export function numberOrVariable({ variables }: EventContext, text: string): number {
  const value = text === "" ? NaN : Number(text);
  return Number.isNaN(value) ? Number(variables.get(text) ?? 0) : value;
}
