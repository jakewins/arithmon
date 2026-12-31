import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { Monster } from "../../model/Monster";
import { markCaught } from "../../model/monsterRegistry";
import type { TradeSceneData } from "../../scenes/TradeScene";

/**
 * `trading <variable>,<slug>`: a new monster of this kind takes the place of the one whose id is in the variable, at
 * the same level. Without a trade the rest of the event does not run, so that the player can come back later.
 * Upstream goes on and notes a trade that never was.
 */
class TradingAction implements EventAction {
  type = "trading";
  screen = "TradingTransition";
  done = false;
  endsEvent = true;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [variable, received] = this.args;
    const { player, monsterRegistry } = ctx.session;
    const id = ctx.variables.get(variable);
    const sent = player.monsters.find((monster) => monster.id === id);
    if (!sent) {
      this.done = true;
      return;
    }

    const data: TradeSceneData = {
      sent,
      received,
      onTrade: () => {
        const monster = Monster.spawn(received, sent.level);
        monster.acquire("traded");
        player.monsters[player.monsters.indexOf(sent)] = monster;
        markCaught(monsterRegistry, received);
        this.endsEvent = false;
      },
    };
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("TradeScene", data);
    scene.get("TradeScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("trading", (args) => new TradingAction(args));
