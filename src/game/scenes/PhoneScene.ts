import type { DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { getInventoryItems } from "../item/inventory";
import type { ItemDef } from "../item/item";
import { transactions, transfer, type Transaction } from "../bank";
import { weakenContacts } from "../contacts";
import { session } from "../session";
import { itemTexture, loadItemPictures } from "../ui/itemPicture";
import { BankPage } from "../ui/bankPage";
import { ContactsPage } from "../ui/contactsPage";
import { NumberPicker } from "../ui/pcScreens";
import { PhoneHome, TownMap } from "../ui/phoneScreens";
import { ViewScene } from "../ui/views";

/** Maps of these types have a signal. */
const NETWORK = ["town", "clinic", "shop"];

const MONEY_STEP = 100;

/** The Nu Phone, which the pause menu opens. Each app is an item. */
export class PhoneScene extends ViewScene implements DebugStateProvider {
  private apps: Record<string, () => Promise<void>> = {
    app_banking: () => this.openBank(),
    app_map: () => this.openMap(),
    app_contacts: () => this.openContacts(),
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

  /** Until the player moves money or leaves, as upstream. */
  private async openBank(): Promise<void> {
    if (!hasSignal()) return this.say(t("no_signal"), true);
    const { player, bills } = session;
    const owed = Object.keys(bills).filter((bill) => bills[bill] > 0);
    const page = this.open(
      new BankPage(
        this,
        [
          `${t("wallet")}: ${dollars(player.money)}`,
          `${t("bank")}: ${dollars(session.bank)}`,
          ...owed.map((bill) => `${t(bill)}: ${bills[bill]}`),
        ],
        transactions(owed.length > 0),
      ),
    );
    for (;;) {
      const chosen = await this.result(page);
      if (chosen === "back" || (await this.moveMoney(chosen, owed))) break;
    }
    this.close(page);
  }

  /** False if the player cancels. */
  private async moveMoney(transaction: Transaction, owed: string[]): Promise<boolean> {
    let bill: string | undefined;
    if (transaction === "pay" || transaction === "e_pay") {
      const chosen = await this.askLabels(owed.map(t));
      if (chosen === undefined) return false;
      bill = owed[chosen];
    }
    const isFromWallet = transaction === "deposit" || transaction === "pay";
    const max = isFromWallet ? session.player.money : session.bank;
    const options = { title: t(transaction), min: 0, step: MONEY_STEP };
    const picker = this.open(new NumberPicker(this, max, options));
    const amount = await this.result(picker);
    this.close(picker);
    if (amount === "back") return false;
    transfer(transaction, amount, bill);
    return true;
  }

  /** Upstream's list of calls has no answer for anybody in the campaign. */
  private async openContacts(): Promise<void> {
    const { contacts, player } = session;
    weakenContacts(contacts, player.steps);
    const page = this.open(new ContactsPage(this, contacts));
    for (;;) {
      const chosen = await this.result(page);
      if (chosen === "back") break;
      const call = `${t("action_call")} ${t(contacts[chosen].slug).toUpperCase()}`;
      if ((await this.askLabels([call])) !== undefined) await this.say(t("phone_no_answer"), true);
    }
    this.close(page);
  }

  private async openMap(): Promise<void> {
    if (session.seenTowns.length === 0) return this.say(t("nu_map_missing"), true);
    const map = this.open(new TownMap(this, session.seenTowns, session.mapMeta?.slug));
    await this.result(map);
    this.close(map);
  }
}

function dollars(amount: number): string {
  return `$${String(amount).padStart(4)}`;
}

function hasSignal(): boolean {
  return NETWORK.includes(session.locationType);
}
