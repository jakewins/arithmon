import { ITEMS } from "../../data/items";
import { t } from "../../i18n";
import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { removeItem } from "../../item/inventory";
import { nextToEvolve } from "../../model/evolution";
import type { Monster } from "../../model/Monster";
import { markCaught } from "../../model/monsterRegistry";
import type { EvolutionSceneData } from "../../scenes/EvolutionScene";
import type { GameSession } from "../../session";

/** `evolution player`: asks about the first monster that wants to evolve. The event comes again for the next. */
class EvolutionAction implements EventAction {
  type = "evolution";
  screen = "EvolutionState";
  done = false;

  start(ctx: EventContext): void {
    const monster = nextToEvolve(ctx.session);
    if (!monster) {
      this.done = true;
      return;
    }
    const { species, item } = monster.evolving!;
    const data: EvolutionSceneData = {
      monster,
      species,
      question: evolutionQuestion(item),
      onAnswer: (isYes) => answerEvolution(ctx.session, monster, isYes),
    };
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("EvolutionScene", data);
    scene.get("EvolutionScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

/** The words about the item are ours. Upstream does not say that it will be gone. */
export function evolutionQuestion(item?: string): string {
  if (!item) return t("allow_evolution");
  const { name, category } = ITEMS[item];
  // Each fossil is in the world once, and a scientist needs it.
  const warning = category === "fossil" ? "There is only one. " : "";
  return `The ${name} will be used up.\n${warning}${t("allow_evolution")}`;
}

/** After a NO nothing has changed, and the next level asks again. An item is still in the bag. */
export function answerEvolution(session: GameSession, monster: Monster, isYes: boolean): void {
  const { species, item } = monster.evolving!;
  monster.evolving = null;
  if (!isYes) return;
  if (item) removeItem(session.player.inventory, item);
  monster.evolveInto(species);
  markCaught(session.monsterRegistry, species);
}

registerAction("evolution", () => new EvolutionAction());
