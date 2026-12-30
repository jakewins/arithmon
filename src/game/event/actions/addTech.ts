import { TECHNIQUES, techniqueKey } from "../../data/techniques";
import { partyMonsterInVariable } from "../monsterVariable";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/** The largest value of each optional number. The smallest is 0. */
const LIMITS = { power: 3, potency: 1, accuracy: 1 };

/**
 * `add_tech <variable>,<technique>[,power][,potency][,accuracy]`: teaches the monster whose id is
 * in the variable, the player's or a trainer's. As upstream, a fifth technique comes on top.
 */
class AddTechAction implements EventAction {
  type = "add_tech";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.done = true;
    const [variable, slug, ...numbers] = this.args;
    const monster = partyMonsterInVariable(ctx, variable);
    if (!monster) return console.info(`add_tech: no monster in "${variable}"`);

    const technique = TECHNIQUES[techniqueKey(slug)];
    if (!technique) return console.warn(`add_tech: no technique "${slug}"`);
    if (monster.techniques.some((known) => known.slug === technique.slug)) return;

    const [power, potency, accuracy] = numbers.map((text) => (text ? Number(text) : undefined));
    const changes = {
      power: power ?? technique.power,
      potency: potency ?? technique.potency,
      accuracy: accuracy ?? technique.accuracy,
    };
    for (const [name, max] of Object.entries(LIMITS)) {
      const value = changes[name as keyof typeof LIMITS];
      if (!(value >= 0 && value <= max)) {
        return console.warn(`add_tech: ${name} ${value} is not from 0 to ${max}`);
      }
    }
    monster.techniques.push({ ...technique, ...changes });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("add_tech", (args) => new AddTechAction(args));
