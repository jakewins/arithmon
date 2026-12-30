import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { MONSTERS, evolutionAtLevel } from "../../data/monsters";
import { Monster } from "../../model/Monster";
import { traitsAfterEvolution } from "../../model/traits";
import { markCaught } from "../../model/monsterRegistry";

class EvolutionAction implements EventAction {
  type = "evolution";
  done = false;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_args: string[]) {}

  start(ctx: EventContext): void {
    const party = ctx.session.player.monsters;
    for (let i = 0; i < party.length; i++) {
      const mon = party[i];
      const species = evolutionAtLevel(MONSTERS[mon.slug], mon.level);
      if (!species) continue;
      const evolved = Monster.spawn(species, mon.level, traitsAfterEvolution(mon.traits, species));
      evolved.currentHp = Math.min(mon.currentHp, evolved.maxHp);
      evolved.totalXp = mon.totalXp;
      evolved.bond = mon.bond;
      evolved.steps = mon.steps;
      evolved.acquisition = mon.acquisition;
      if (mon.name !== MONSTERS[mon.slug].name) evolved.name = mon.name;
      evolved.plague = mon.plague;
      party[i] = evolved;
      markCaught(ctx.session.monsterRegistry, evolved.slug);
      console.log(`${mon.name} evolved into ${evolved.name}!`);
    }
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("evolution", (args) => new EvolutionAction(args));
