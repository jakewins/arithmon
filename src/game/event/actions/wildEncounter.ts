import { MONSTERS } from "../../data/monsters";
import { Monster, getLeadMonster } from "../../model/Monster";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";
import { startWildBattle } from "../wildBattle";

/**
 * wild_encounter <monster>,<level>[,<experience factor>][,<money factor>][,<background>][,<flash color>][,<held item>]
 *
 * The values from the money factor on do nothing. The event goes on after each end of the battle.
 * If no monster can fight, the event ends. Upstream goes on, and the wild monster is lost.
 */
class WildEncounterAction implements EventAction {
  type = "wild_encounter";
  screen = "CombatState";
  done = false;
  endsEvent = false;

  constructor(private args: string[]) {
    if (!MONSTERS[args[0]]) throw new Error(`wild_encounter: unknown monster "${args[0]}"`);
  }

  start(ctx: EventContext): void {
    const lead = getLeadMonster(ctx.session.player.monsters);
    if (!lead) {
      this.endsEvent = true;
      this.done = true;
      return;
    }
    const [slug, level, expModifier] = this.args;
    const wild = Monster.spawn(slug, Number(level));
    wild.expModifier = Number(expModifier || 1);
    startWildBattle(ctx, lead, wild, () => (this.done = true));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("wild_encounter", (args) => new WildEncounterAction(args));
