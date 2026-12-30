import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { monsterInVariable } from "../monsterVariable";

const OWNER = "owner_";

/** Upstream's `current_hp` is our `currentHp`. */
const toOurName = (attribute: string) =>
  attribute.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase());

/**
 * `info <variable>,<attribute>`: writes `info_<attribute>` for the monster whose id is in the variable, or
 * for its owner with `owner_<attribute>`. Without such a monster it writes nothing.
 */
class InfoAction implements EventAction {
  type = "info";
  done = false;

  private variable: string;
  private attribute: string;

  constructor(args: string[]) {
    [this.variable, this.attribute] = args;
  }

  start(ctx: EventContext): void {
    this.done = true;
    const monster = monsterInVariable(ctx, this.variable);
    if (!monster) return;
    const isOwner = this.attribute.startsWith(OWNER);
    const source: object = isOwner ? ctx.session.player : monster;
    const name = toOurName(isOwner ? this.attribute.slice(OWNER.length) : this.attribute);
    const value = (source as Record<string, unknown>)[name];
    if (value === undefined) {
      console.warn(`info: we have no "${this.attribute}"`);
      return;
    }
    ctx.variables.set(`info_${this.attribute}`, String(value));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("info", (args) => new InfoAction(args));
