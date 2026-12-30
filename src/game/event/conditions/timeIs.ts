import type { EventCondition } from "../types";
import { registerCondition } from "../registry";
import { timeFacts } from "../../clock";

/** `time_is <field>,equals,<value>`: asks the clock, not the variables. The campaign only uses `equals`. */
class TimeIsCondition implements EventCondition {
  type = "time_is";

  constructor(
    private field: string,
    operator: string,
    private value: string,
  ) {
    if (operator !== "equals") throw new Error(`time_is does not know "${operator}"`);
    if (!(field in timeFacts())) throw new Error(`time_is does not know "${field}"`);
  }

  test(): boolean {
    return timeFacts()[this.field] === this.value;
  }
}

registerCondition(
  "time_is",
  ([field, operator, value]) => new TimeIsCondition(field, operator, value),
);
