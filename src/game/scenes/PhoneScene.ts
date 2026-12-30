import type { DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { getInventoryItems } from "../item/inventory";
import type { ItemDef } from "../item/item";
import { session } from "../session";
import { itemTexture, loadItemPictures } from "../ui/itemPicture";
import { PhoneHome, TownMap } from "../ui/phoneScreens";
import { ViewScene } from "../ui/views";

/** Maps of these types have a signal. */
const NETWORK = ["town", "clinic", "shop"];

/** The Nu Phone, which the pause menu opens. Each app is an item. */
export class PhoneScene extends ViewScene implements DebugStateProvider {
  private apps: Record<string, () => Promise<void>> = {
    app_map: () => this.openMap(),
  };

  constructor() {
    super("PhoneScene");
  }

  preload() {
    loadItemPictures(this, this.installedApps());
  }

  create() {
    this.run(async () => {
      await this.showApps();
      this.scene.resume("PauseMenuScene");
    });
  }

  getDebugState(): Record<string, unknown> {
    return { phone: { openViews: this.views.length } };
  }

  /** In the order in which the player got them, as upstream. */
  private installedApps(): ItemDef[] {
    return getInventoryItems(session.player.inventory)
      .map(({ item }) => item)
      .filter(({ slug }) => slug in this.apps);
  }

  private async showApps(): Promise<void> {
    const items = this.installedApps();
    const heading = t(hasSignal() ? "omnichannel_mobile" : "no_signal");
    const entries = items.map((item) => ({
      picture: itemTexture(item),
      name: item.name.toUpperCase(),
      description: item.description,
    }));
    const phone = this.open(new PhoneHome(this, heading, entries));
    for (;;) {
      const chosen = await this.result(phone);
      if (chosen === "back") return;
      if (chosen.part === "name") await this.say(t("uninstall_app"), true);
      else await this.apps[items[chosen.app].slug]();
    }
  }

  private async openMap(): Promise<void> {
    if (session.seenTowns.length === 0) return this.say(t("nu_map_missing"), true);
    const map = this.open(new TownMap(this, session.seenTowns, session.mapMeta?.slug));
    await this.result(map);
    this.close(map);
  }
}

function hasSignal(): boolean {
  return NETWORK.includes(session.locationType);
}
