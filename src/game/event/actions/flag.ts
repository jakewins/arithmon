/** Reads a yes or no in the arguments of an action, as upstream's parse_flag. Missing means no. */
export function isFlagSet(arg: string | undefined): boolean {
  return ["true", "1", "yes"].includes((arg ?? "").trim().toLowerCase());
}
