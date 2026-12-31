import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { MONSTERS } from "../../data/monsters";
import type { Monster } from "../../model/Monster";
import type { PickMonsterSceneData } from "../../scenes/PickMonsterScene";

/** The filters that the campaign uses. Upstream has more, but not `owner`. */
const FILTERS: Record<string, (monster: Monster) => string | undefined> = {
  slug: ({ slug }) => slug,
  evolution_stage: ({ slug }) => MONSTERS[slug].stage,
  owner: ({ owner }) => owner,
};

/**
 * `get_player_monster <variable>[,<filter>,<value>]`: the player chooses a monster of the party. The variable gets
 * its id, `no_choice` if the player goes back, or `no_options` if no monster fits. Without a filter the player must
 * choose, except with `optional` in its place, which is ours, as is more than one value: `rhincus:shammer`.
 */
class GetPlayerMonsterAction implements EventAction {
  type = "get_player_monster";
  screen = "MonsterMenuState";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [variable, filter, value = ""] = this.args;
    const values = value.split(":");
    const isAny = !filter || filter === "optional";
    const canPick = (monster: Monster) =>
      isAny || values.includes(FILTERS[filter]?.(monster) ?? "");
    // Upstream opens the party also if nothing in it fits. The player can then only go back.
    const party = ctx.session.player.monsters;
    if (!party.some(canPick)) {
      ctx.variables.set(variable, "no_options");
      this.done = true;
      return;
    }

    ctx.variables.set(variable, "no_choice");
    const data: PickMonsterSceneData = {
      party,
      canPick,
      canGoBack: !!filter,
      onPick: (monster) => ctx.variables.set(variable, monster.id),
    };
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("PickMonsterScene", data);
    scene.get("PickMonsterScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("get_player_monster", (args) => new GetPlayerMonsterAction(args));
