import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { getShop } from "../../data/shops";
import type { ShopMenu, ShopSceneData } from "../../scenes/ShopScene";

/** The menus that the campaign uses, and their two halves. Upstream has more. */
const MENUS: ShopMenu[] = ["both_item", "buy_item", "sell_item", "buy_monster"];

/** `open_shop <npc>,<menu>`: the shop that `set_economy` gave to this character. */
class OpenShopAction implements EventAction {
  type = "open_shop";
  screen = "ShopState";
  done = false;

  constructor(private args: string[]) {}

  start(ctx: EventContext): void {
    const [npc, menuName] = this.args;
    const shop = getShop(ctx.variables.get(`economy_${npc}`) ?? "");
    const menu = MENUS.find((name) => name === menuName);
    if (!shop || !menu) {
      console.warn(`open_shop: no shop for "${this.args.join(",")}"`);
      this.done = true;
      return;
    }

    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("ShopScene", { shop, menu } satisfies ShopSceneData);
    scene.get("ShopScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("open_shop", (args) => new OpenShopAction(args));
