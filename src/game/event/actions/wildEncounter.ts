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
 *
 * `wild_encounter_to_win` is ours, for the Kernel: its event goes on only after a win or a catch.
 */
class WildEncounterAction implements EventAction {
  screen = "CombatState";
  done = false;
  endsEvent = false;

  constructor(
    public type: "wild_encounter" | "wild_encounter_to_win",
    private args: string[],
  ) {
    if (!MONSTERS[args[0]]) throw new Error(`${type}: unknown monster "${args[0]}"`);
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
    startWildBattle(ctx, lead, wild, (outcome) => {
      this.done = true;
      this.endsEvent = this.type === "wild_encounter_to_win" && outcome !== "win";
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("wild_encounter", (args) => new WildEncounterAction("wild_encounter", args));
registerAction(
  "wild_encounter_to_win",
  (args) => new WildEncounterAction("wild_encounter_to_win", args),
);
