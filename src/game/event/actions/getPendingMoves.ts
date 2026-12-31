import { withTooManyTechniques } from "../../model/party";
import type { TechniquesSceneData } from "../../scenes/TechniquesScene";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/**
 * `get_pending_moves <variable>`: the player chooses which technique the first monster with more than four forgets.
 * `remove_tech` then reads the variable. The event comes again for the next one.
 */
class GetPendingMovesAction implements EventAction {
  type = "get_pending_moves";
  screen = "MonsterMovesState";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const monster = withTooManyTechniques(ctx.session.player.monsters);
    if (!monster) {
      this.done = true;
      return;
    }
    const data: TechniquesSceneData = {
      monsters: [monster],
      index: 0,
      onForget: ({ slug }) => ctx.variables.set(this.args[0], `${monster.id} ${slug}`),
    };
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("TechniquesScene", data);
    scene.get("TechniquesScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("get_pending_moves", (args) => new GetPendingMovesAction(args));
