import { removeItem } from "../../item/inventory";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/** `remove_tech <variable>`: the monster forgets the technique that `get_pending_moves` wrote there. */
class RemoveTechAction implements EventAction {
  type = "remove_tech";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    this.done = true;
    const [id, slug] = (ctx.variables.get(this.args[0]) ?? "").split(" ");
    ctx.variables.remove(this.args[0]);
    const { monsters, inventory } = ctx.session.player;
    const monster = monsters.find((m) => m.id === id);
    if (!monster) return;
    const isNewest = monster.techniques[monster.techniques.length - 1].slug === slug;
    monster.techniques = monster.techniques.filter((technique) => technique.slug !== slug);
    // As the machine taught nothing, it stays in the bag.
    if (monster.taughtBy && !isNewest) removeItem(inventory, monster.taughtBy);
    monster.taughtBy = null;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("remove_tech", (args) => new RemoveTechAction(args));
