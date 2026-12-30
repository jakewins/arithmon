import { Scene } from "phaser";
import { ITEMS } from "../data/items";
import type { ShopDef } from "../data/shops";
import { debugBridge, type DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { getInventoryItems } from "../item/inventory";
import { buy, mostToBuy, offersToBuy, offersToSell, sell, type Offer } from "../item/shop";
import { session } from "../session";
import { itemTexture, loadItemPictures } from "../ui/itemPicture";
import { onMenuKey } from "../ui/keys";
import type { PcScreen } from "../ui/pcScreens";
import { announceScreen } from "../ui/screens";
import { ShopChoice, ShopList, TradePicker } from "../ui/shopScreens";

/** What the player can do in the shop. `both_item` asks first. */
export type ShopMenu = "both_item" | "buy_item" | "sell_item" | "buy_monster";

export interface ShopSceneData {
  shop: ShopDef;
  menu: ShopMenu;
}

type Trade = Exclude<ShopMenu, "both_item">;

/** A shop. The world is behind it. The last screen that is open gets the keys. */
export class ShopScene extends Scene implements DebugStateProvider {
  private shop!: ShopDef;
  private menu!: ShopMenu;
  private trade: Trade = "buy_item";
  private choice?: ShopChoice;
  private list?: ShopList;
  private picker?: TradePicker;
  private stopKeys = () => {};

  constructor() {
    super("ShopScene");
  }

  init({ shop, menu }: ShopSceneData) {
    this.shop = shop;
    this.menu = menu;
    this.choice = this.list = this.picker = undefined;
  }

  preload() {
    this.load.image("item_menu_bg", "assets/ui/item/item_menu_bg.png");
    const forSale = this.shop.items.map(({ slug }) => ITEMS[slug]);
    const owned = getInventoryItems(session.player.inventory).map(({ item }) => item);
    loadItemPictures(this, [...forSale, ...owned]);
  }

  create() {
    announceScreen(this);
    this.stopKeys = onMenuKey(this, (key) => this.topScreen()?.press(key));
    if (this.menu === "both_item") {
      const canSell = session.player.inventory.size > 0;
      const lines = canSell ? ["buy", "sell"] : ["buy"];
      this.choice = new ShopChoice(
        this,
        lines.map((line) => t(line).toUpperCase()),
      );
    } else {
      this.openList(this.menu);
    }
  }

  update(_time: number, delta: number) {
    const top = this.topScreen();
    for (const screen of [this.choice, this.list, this.picker]) {
      screen?.update(delta / 1000, screen === top);
    }
    if (this.picker) this.readPicker(this.picker);
    else if (this.list) this.readList(this.list);
    else if (this.choice) this.readChoice(this.choice);
  }

  private topScreen(): PcScreen | undefined {
    return this.picker ?? this.list ?? this.choice;
  }

  private readChoice(choice: ShopChoice): void {
    const { result } = choice;
    choice.result = undefined;
    if (result === "back") this.leave();
    else if (result !== undefined) this.openList(result === 0 ? "buy_item" : "sell_item");
  }

  private openList(trade: Trade): void {
    this.trade = trade;
    this.list = new ShopList(this);
    this.showOffers(this.list);
  }

  private showOffers(list: ShopList): void {
    list.show(
      this.offers().map((offer) => ({
        offer,
        picture:
          offer.type === "item"
            ? { key: itemTexture(ITEMS[offer.slug]), size: 24 }
            : { key: `${offer.slug}-battle`, size: 64 },
      })),
    );
  }

  private offers(): Offer[] {
    if (this.trade === "sell_item") return offersToSell(session, this.shop);
    return offersToBuy(session, this.shop, this.trade === "buy_item" ? "item" : "monster");
  }

  private readList(list: ShopList): void {
    const { result } = list;
    list.result = undefined;
    if (result === "back") {
      list.destroy();
      this.list = undefined;
      if (!this.choice) this.leave();
    } else if (result) {
      const most = this.trade === "sell_item" ? result.count! : mostToBuy(session, result);
      this.picker = new TradePicker(this, most, result.price, session.player.money);
    }
  }

  private readPicker(picker: TradePicker): void {
    const { result } = picker;
    if (result === undefined) return;
    picker.destroy();
    this.picker = undefined;
    const offer = this.list?.chosen;
    if (result === "back" || !offer) return;

    const isSale = this.trade === "sell_item";
    if (!(isSale ? sell : buy)(session, this.shop, offer, result)) return;
    const event = isSale ? "shop_sell" : "shop_buy";
    debugBridge.emit(event, { slug: offer.slug, count: result, price: offer.price });
    this.showOffers(this.list!);
  }

  private leave(): void {
    this.stopKeys();
    this.scene.stop();
  }

  getDebugState(): Record<string, unknown> {
    const screen = this.picker ? "number" : this.list ? this.trade : "choice";
    return {
      shop: {
        screen,
        offers: this.list ? this.offers() : [],
        selected: this.list ? this.list.chosen?.slug : this.choice?.selected,
        number: this.picker?.number,
      },
    };
  }
}
