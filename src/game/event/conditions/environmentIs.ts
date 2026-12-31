import type { EventCondition, EventContext, EventDef } from "../types";
import { registerCondition } from "../registry";

/**
 * `environment_is <name>`
 *
 * In the water of many maps the background changes on each frame. A wild monster can come on one frame of a step, so
 * for those events the frame before counts too, and `random_encounter` halves its rolls.
 */
class EnvironmentIsCondition implements EventCondition {
  type = "environment_is";

  constructor(private args: string[]) {}

  test({ session, environments }: EventContext, def: EventDef): boolean {
    const [wanted] = this.args;
    const isForMonsters = def.actions.some(({ type }) => type === "random_encounter");
    if (isForMonsters && environments) return environments.includes(wanted);
    return session.environment === wanted;
  }
}

registerCondition("environment_is", (args) => new EnvironmentIsCondition(args));
