import type { Scene } from "phaser";
import { playSound } from "../audio";
import { MONSTERS } from "../data/monsters";
import { debugBridge, type DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { addItem, getInventoryItems, removeItem } from "../item/inventory";
import {
  createKennel,
  isKennelFull,
  kennelLimit,
  SHELTER,
  visibleKennels,
  type Kennel,
} from "../model/kennels";
import { PARTY_LIMIT, type Monster } from "../model/Monster";
import { isInfected } from "../model/plague";
import { bagOf, LOCKER, session } from "../session";
import { itemTexture, loadItemPictures } from "../ui/itemPicture";
import { ItemTargetView, loadItemTargetView } from "../ui/itemTargetView";
import type { MenuKey } from "../ui/keys";
import {
  BoxList,
  FirstLook,
  ITEM_LAYOUT,
  MONSTER_LAYOUT,
  NumberPicker,
  StoragePage,
  type PageEntry,
} from "../ui/pcScreens";
import { ViewScene, type View } from "../ui/views";
import type { BagSceneData } from "./BagScene";
import type { MonsterPagesData } from "./PartyMonsterScene";

const MENU_SOUND = "sound_menu_select";
/** With this many kinds of item in the bag, the locker gives nothing back. */
const BAG_LIMIT = 30;
const MONSTER_FRAME = { x: 0, y: 0, w: 64, h: 64 };
const ITEM_FRAME = { x: 0, y: 0, w: 24, h: 24 };

/** What the player sees after a change to a stored monster: the page again, or the world. */
type AfterChange = { place: "page" } | { place: "world"; text?: string };

/** The PC: boxes for monsters and a locker for items. The world is behind it. */
export class StorageScene extends ViewScene implements DebugStateProvider {
  constructor() {
    super("StorageScene");
  }

  preload() {
    loadItemTargetView(this);
    loadItemPictures(
      this,
      lockerItems().map(({ item }) => item),
    );
  }

  create() {
    createKennel(session.kennels, SHELTER);
    this.run(() => this.showPcMenu());
  }

  getDebugState(): Record<string, unknown> {
    return { storage: { openViews: this.views.length } };
  }

  // --- The menu of the PC ---

  private async showPcMenu(): Promise<void> {
    const lines = pcMenuLines();
    const menu = this.openMenu(lines, false);
    for (;;) {
      const line = lines[(await menu.next())!];
      if (line === "menu_multiplayer") {
        await this.say(t("not_implemented"));
      } else if (line === "menu_item_storage" && bagSize() >= BAG_LIMIT) {
        await this.say(t("menu_storage_items_full"));
      } else {
        menu.close();
        return this.runLine(line);
      }
    }
  }

  private async runLine(line: string): Promise<void> {
    switch (line) {
      case "menu_storage":
        return this.takeMonster();
      case "menu_dropoff":
        return this.putMonsterAway();
      case "menu_item_storage":
        return this.takeItem();
      case "menu_item_dropoff":
        return this.putItemAway();
    }
  }

  // --- Monsters ---

  /** The name of the box that the player chooses. `problem` is why a box cannot be chosen. */
  private async chooseKennel(
    problem: (kennel: Kennel) => string | undefined,
  ): Promise<string | undefined> {
    const names = visibleKennels(session.kennels);
    const list = this.open(new BoxList(this, names.map(kennelLine)));
    for (;;) {
      const chosen = await this.result(list);
      const text = chosen === "back" ? undefined : problem(session.kennels[names[chosen]]);
      if (text === undefined) {
        this.close(list);
        return chosen === "back" ? undefined : names[chosen];
      }
      await this.say(text);
    }
  }

  private async takeMonster(): Promise<void> {
    const name = await this.chooseKennel(({ monsters }) =>
      monsters.length === 0 ? t("menu_storage_empty_kennel") : undefined,
    );
    if (name === undefined) return;

    const kennel = session.kennels[name];
    const page = this.open(new StoragePage(this, MONSTER_LAYOUT));
    while (kennel.monsters.length > 0) {
      const monsters = sortedBySlug(kennel.monsters, (m) => m.slug);
      page.show(kennelLine(name), monsters.map(monsterEntry));
      const chosen = await this.result(page);
      if (chosen === "back") break;
      const monster = monsters[chosen.entry];
      if (chosen.part === "label") {
        await this.showFacts(kennel.monsters, monster);
        continue;
      }
      const after = await this.changePlace(monster, name);
      if (after.place === "page") continue;
      this.close(page);
      if (after.text) await this.say(after.text, true);
      return;
    }
    this.close(page);
  }

  /** The arrow keys on both pages go through the box in the order the monsters came, as upstream. */
  private async showFacts(monsters: Monster[], monster: Monster): Promise<void> {
    const line = await this.ask(["info", "tech"]);
    if (line === undefined) return;
    const key = line === 0 ? "PartyMonsterScene" : "TechniquesScene";
    const index = monsters.indexOf(monster);
    await this.openScene(key, { monsters, index } satisfies MonsterPagesData);
  }

  /** Pick, move or release a monster. */
  private async changePlace(monster: Monster, from: string): Promise<AfterChange> {
    const party = session.player.monsters;
    const others = visibleKennels(session.kennels).filter(
      (name) => name !== from && !isKennelFull(session.kennels[name]),
    );
    const lines = [
      ...(party.length < PARTY_LIMIT ? ["pick"] : []),
      ...(others.length > 0 ? ["move"] : []),
      "release",
    ];
    const menu = this.openMenu(lines);
    for (;;) {
      const chosen = await menu.next();
      if (chosen === undefined) {
        menu.close();
        return { place: "page" };
      }
      switch (lines[chosen]) {
        case "pick":
          menu.close();
          takeOut(monster, from);
          party.push(monster);
          return {
            place: "world",
            text: t("menu_storage_take_monster").replace("{name}", monster.name),
          };
        case "move": {
          const target = others.length === 1 ? 0 : await this.ask(others.map(kennelName));
          if (target === undefined) break;
          menu.close();
          takeOut(monster, from);
          session.kennels[others[target]].monsters.push(monster);
          debugBridge.emit("storage_moved", { slug: monster.slug, to: others[target] });
          return { place: others.length === 1 ? "page" : "world" };
        }
        case "release": {
          const answer = await this.ask(["no", "yes"]);
          if (answer === undefined) break;
          menu.close();
          if (answer === 0) return { place: "world" };
          takeOut(monster, from);
          debugBridge.emit("storage_released", { slug: monster.slug });
          return { place: "world", text: t("tuxemon_released").replace("{name}", monster.name) };
        }
      }
    }
  }

  private async putMonsterAway(): Promise<void> {
    const name = await this.chooseKennel((kennel) =>
      isKennelFull(kennel) ? t("menu_storage_full_kennel") : undefined,
    );
    if (name === undefined) return;
    const party = session.player.monsters;
    const able = party.filter((m) => !m.fainted);
    const list = this.open(new PartyList(this, party, (m) => able.length !== 1 || m !== able[0]));
    for (;;) {
      const chosen = await this.result(list);
      if (chosen !== "back" && isInfected(party[chosen])) {
        await this.say(t("menu_storage_infected_monster"), true);
        continue;
      }
      this.close(list);
      if (chosen !== "back") session.kennels[name].monsters.push(...party.splice(chosen, 1));
      return;
    }
  }

  // --- Items ---

  private async chooseLocker(): Promise<boolean> {
    const items = lockerItems();
    const line = `${t(LOCKER).toUpperCase()} (T${items.length}-I${countOf(items)})`;
    const list = this.open(new BoxList(this, [line]));
    const chosen = await this.result(list);
    this.close(list);
    return chosen !== "back";
  }

  private async takeItem(): Promise<void> {
    if (!(await this.chooseLocker())) return;
    const items = sortedBySlug(lockerItems(), ({ item }) => item.slug);
    const page = this.open(new StoragePage(this, ITEM_LAYOUT));
    page.show(
      `${t(LOCKER).toUpperCase()} (${items.length} types - ${countOf(items)} items)`,
      items.map(({ item, count }) => ({
        picture: { key: itemTexture(item), frame: ITEM_FRAME },
        label: `${item.name.toUpperCase()} x${count}`,
      })),
    );
    let text: string | undefined;
    while (text === undefined) {
      const chosen = await this.result(page);
      if (chosen === "back") break;
      if (chosen.part === "label") continue;
      const { item, count } = items[chosen.entry];
      text = await this.takeOrDisband(item.slug, item.name, count);
    }
    this.close(page);
    if (text !== undefined) await this.say(text, true);
  }

  /** Returns what happened, or undefined for cancel. */
  private async takeOrDisband(
    slug: string,
    name: string,
    count: number,
  ): Promise<string | undefined> {
    const lines = ["take", "disband"];
    const menu = this.openMenu(lines);
    for (;;) {
      const chosen = await menu.next();
      if (chosen === undefined) {
        menu.close();
        return undefined;
      }
      const picker = this.open(new NumberPicker(this, count));
      const number = await this.result(picker);
      this.close(picker);
      if (number === "back") continue;
      menu.close();
      removeItem(bagOf(session, LOCKER), slug, number);
      const isTaken = lines[chosen] === "take";
      if (isTaken) addItem(session.player.inventory, slug, number);
      const text = t(isTaken ? "menu_storage_take_item" : "item_disbanded");
      return text.replace("{nr}", String(number)).replace("{name}", name);
    }
  }

  private async putItemAway(): Promise<void> {
    if (!(await this.chooseLocker())) return;
    await this.openScene("BagScene", {
      store: (slug, count) => {
        if (removeItem(session.player.inventory, slug, count)) {
          addItem(bagOf(session, LOCKER), slug, count);
        }
      },
    } satisfies BagSceneData);
  }
}

/** The party, as the bag shows it. The cursor skips a monster that must stay. */
class PartyList implements View {
  /** Index in the party. */
  result?: number | "back";
  private firstLook = new FirstLook();
  private view: ItemTargetView;

  constructor(scene: Scene, party: Monster[], canLeave: (monster: Monster) => boolean) {
    this.view = new ItemTargetView(scene, party, canLeave);
  }

  update(): void {
    this.firstLook.update();
  }

  press(key: MenuKey): void {
    if (!this.firstLook.isOver) return;
    if (key === "confirm") this.result ??= this.view.selected;
    else if (key === "back") this.result ??= "back";
    else if (key === "up" || key === "down") {
      if (this.view.move(key === "up" ? -1 : 1)) playSound(MENU_SOUND);
    }
  }

  destroy(): void {
    this.view.destroy();
  }
}

/** What the PC offers now, as keys of the translations. */
function pcMenuLines(): string[] {
  const { kennels, player } = session;
  const isMonsterStored = visibleKennels(kennels).some((name) => kennels[name].monsters.length > 0);
  return [
    ...(isMonsterStored ? ["menu_storage"] : []),
    ...(player.monsters.length > 1 ? ["menu_dropoff"] : []),
    ...(lockerItems().length > 0 ? ["menu_item_storage"] : []),
    ...(bagSize() > 1 ? ["menu_item_dropoff"] : []),
    "menu_multiplayer",
    "log_off",
  ];
}

const lockerItems = () => getInventoryItems(bagOf(session, LOCKER));
const bagSize = () => getInventoryItems(session.player.inventory).length;
const countOf = (items: { count: number }[]) => items.reduce((sum, { count }) => sum + count, 0);

/** Upstream sorts by slug and not by name. */
function sortedBySlug<T>(things: T[], slugOf: (thing: T) => string): T[] {
  return [...things].sort((a, b) => (slugOf(a) < slugOf(b) ? -1 : slugOf(a) > slugOf(b) ? 1 : 0));
}

function takeOut(monster: Monster, from: string): void {
  const { monsters } = session.kennels[from];
  monsters.splice(monsters.indexOf(monster), 1);
}

/** A full shelter that was renamed has no translation, so it keeps its name. */
function kennelName(name: string): string {
  return (name.startsWith(`${SHELTER}_`) ? name : t(name)).toUpperCase();
}

function kennelLine(name: string): string {
  const kennel = session.kennels[name];
  return `${kennelName(name)}: ${kennel.monsters.length}/${kennelLimit(kennel)}`;
}

function monsterEntry(monster: Monster): PageEntry {
  return {
    picture: { key: `${monster.slug}-battle`, frame: MONSTER_FRAME },
    label: (MONSTERS[monster.slug]?.name ?? monster.name).toUpperCase(),
    health: { level: `Lv.${monster.level}`, share: monster.currentHp / monster.maxHp },
  };
}
