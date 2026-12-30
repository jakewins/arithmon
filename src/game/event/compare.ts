/** Upstream's comparison words. False, with a warning, for a word it does not know. */
export function compareNumbers(value: number, operator: string, target: number): boolean {
  switch (operator) {
    case "less_than":
      return value < target;
    case "less_or_equal":
      return value <= target;
    case "greater_than":
      return value > target;
    case "greater_or_equal":
      return value >= target;
    case "equals":
      return value === target;
    case "not_equals":
      return value !== target;
    default:
      console.warn(`unknown comparison: "${operator}"`);
      return false;
  }
}
