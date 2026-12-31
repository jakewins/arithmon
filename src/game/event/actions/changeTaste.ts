import { partyMonsterInVariable } from "../monsterVariable";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/**
 * `change_taste <variable>,<warm|cold>,random,<price>`: gives the monster another taste of that kind. The price is ours:
 * the player pays it here, so that nobody pays for nothing.
 */
class ChangeTasteAction implements EventAction {
  type = "change_taste";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.done = true;
    const [variable, kind, , price] = this.args;
    const { player } = ctx.session;
    const monster = partyMonsterInVariable(ctx, variable);
    if (!monster || player.money < Number(price)) return;
    if (kind !== "warm" && kind !== "cold") return console.warn(`change_taste: no kind "${kind}"`);
    monster.changeTaste(kind);
    player.money -= Number(price);
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("change_taste", (args) => new ChangeTasteAction(args));
