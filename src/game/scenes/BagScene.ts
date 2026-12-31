import { Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { DialogBox } from "../event/ui/dialogBox";
import { bagPages, battleBag, worldBag, type BagEntry } from "../item/bag";
import type { Inventory } from "../item/inventory";
import type { ItemDef } from "../item/item";
import { isTool, toolProblem } from "../item/tool";
import { itemRefusal } from "../combat/statusHandler";
import { canUseItem, itemProblem, useItem } from "../item/use";
import type { LevelUpSummary, Monster } from "../model/Monster";
import { session } from "../session";
import { itemTexture, loadItemPictures } from "../ui/itemPicture";
import { ItemTargetView, loadItemTargetView } from "../ui/itemTargetView";
import { ignoreKeysUntilDrawn, onMenuKey, type MenuKey } from "../ui/keys";
import { NumberPicker } from "../ui/pcScreens";
import { addText, SMALL, withWrap } from "../ui/textStyle";
import type { OverworldScene } from "./OverworldScene";

/** Upstream plays it when the cursor moves or you choose. Turning a page or going back is silent. */
const MENU_SOUND = "sound_menu_select";
const CURSOR_CHAR = "\u25b6";
const PICTURE = { x: 42, y: 18 };
const BACKPACK = { x: 41, y: 64 };
const LIST = { x: 104, y: 8, rowHeight: 7 };
const PAGE_NUMBER = { x: 241, y: 93 };
const DESCRIPTION = { x: 3, y: 104, width: 250 };
const CONFIRM = { x: 101, y: 56, width: 54, height: 28, rowHeight: 10 };
const CONFIRM_OPTIONS = ["USE", "CANCEL"];

export type BagChoice =
  | { type: "capture"; itemSlug: string }
  | { type: "item"; itemSlug: string; targetIndex: number };

/** Given if the bag is opened in a battle. Without it, items are used on the player's party. */
export interface BattleBagData {
  party: Monster[];
  enemy: Monster;
  isWild: boolean;
  inventory: Inventory;
  /** Null if the player leaves without a choice. */
  onClose: (choice: BagChoice | null) => void;
}

export interface BagSceneData {
  battle?: BattleBagData;
  /** Given if the PC opens the bag. Called with what the player puts away. */
  store?: (itemSlug: string, count: number) => void;
}

type View =
  | { mode: "browse" }
  | { mode: "confirm"; item: ItemDef; selected: number; content: Phaser.GameObjects.Container }
  | { mode: "target"; item: ItemDef; monsters: ItemTargetView }
  | { mode: "message"; box: DialogBox }
  | { mode: "number"; item: ItemDef; picker: NumberPicker };

export class BagScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private battle: BattleBagData | null = null;
  private store: BagSceneData["store"];
  private previousScene: Scene | null = null;
  private view: View = { mode: "browse" };
  private pages: BagEntry[][] = [[]];
  private page = 0;
  private selected = 0;
  private list!: Phaser.GameObjects.Container;
  private picture!: Phaser.GameObjects.Image;
  private description!: Phaser.GameObjects.Text;
  private pageNumber!: Phaser.GameObjects.Text;
  private stopKeys: () => void = () => {};

  constructor() {
    super("BagScene");
  }

  init(data: BagSceneData) {
    this.battle = data.battle ?? null;
    this.store = data.store;
    // Phaser gives the old data again if the next launch has none.
    this.sys.settings.data = {};
    const entries = this.battle
      ? battleBag(this.battle.inventory, this.battle.party, this.battle.enemy, this.battle.isWild)
      : worldBag(session.player.inventory);
    this.pages = bagPages(entries);
    this.page = 0;
    this.selected = 0;
    this.view = { mode: "browse" };
  }

  preload() {
    this.load.image("item_menu_bg", "assets/ui/item/item_menu_bg.png");
    this.load.image("backpack", "assets/ui/item/backpack.png");
    loadItemPictures(
      this,
      this.pages.flat().map((e) => e.item),
    );
    loadItemTargetView(this);
  }

  create() {
    this.previousScene = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "BagScene" });
    this.events.once("shutdown", () => {
      debugBridge.emit("scene_stopped", { scene: "BagScene" });
    });

    this.add.image(0, 0, "item_menu_bg").setOrigin(0);
    this.picture = this.add.image(PICTURE.x, PICTURE.y, "backpack").setVisible(false);
    this.add.image(BACKPACK.x, BACKPACK.y, "backpack");
    this.list = this.add.container(0, 0);
    this.pageNumber = addText(this, PAGE_NUMBER.x, PAGE_NUMBER.y, "", SMALL).setOrigin(1);
    this.description = addText(
      this,
      DESCRIPTION.x,
      DESCRIPTION.y,
      "",
      withWrap(SMALL, DESCRIPTION.width),
    ).setLineSpacing(-3);
    this.drawList();

    this.stopKeys = onMenuKey(this, (key) => this.handleKey(key));
  }

  update(_time: number, delta: number) {
    if (this.view.mode === "message") this.view.box.update(delta / 1000, false);
    if (this.view.mode === "number") this.updateNumber(this.view, delta / 1000);
  }

  // --- Input ---

  private handleKey(key: MenuKey) {
    if (this.view.mode === "number") {
      this.view.picker.press(key);
      return;
    }
    switch (key) {
      case "up":
        this.move(-1);
        break;
      case "down":
        this.move(1);
        break;
      case "left":
        this.turnPage(-1);
        break;
      case "right":
        this.turnPage(1);
        break;
      case "confirm":
        this.confirm();
        break;
      case "back":
        this.back();
        break;
    }
  }

  /** Shows the rest of the text, or closes it. */
  private advanceMessage(box: DialogBox) {
    box.update(0, true);
    if (!box.isDone) return;
    box.destroy();
    this.view = { mode: "browse" };
  }

  private move(step: 1 | -1) {
    const { view } = this;
    switch (view.mode) {
      case "browse": {
        const count = this.pages[this.page].length;
        if (count < 2) return;
        playSound(MENU_SOUND);
        this.selected = (this.selected + step + count) % count;
        this.drawList();
        break;
      }
      case "confirm":
        playSound(MENU_SOUND);
        this.openConfirm(view.item, 1 - view.selected);
        break;
      case "target":
        if (view.monsters.move(step)) playSound(MENU_SOUND);
        break;
      case "message":
        break;
    }
  }

  private turnPage(step: 1 | -1) {
    if (this.view.mode !== "browse" || !this.pages[this.page + step]) return;
    this.page += step;
    this.selected = Math.min(this.selected, this.pages[this.page].length - 1);
    this.drawList();
  }

  private confirm() {
    const { view } = this;
    switch (view.mode) {
      case "browse":
        this.chooseItem();
        break;
      case "confirm":
        this.closeConfirm();
        if (view.selected !== 0) break;
        if (isTool(view.item)) this.useTool(view.item);
        else this.openTargets(view.item);
        break;
      case "target":
        playSound(MENU_SOUND);
        this.useOn(view.item, view.monsters.selected);
        break;
      case "message":
        this.advanceMessage(view.box);
        break;
    }
  }

  private back() {
    switch (this.view.mode) {
      case "browse":
        this.close();
        break;
      case "confirm":
        this.closeConfirm();
        break;
      case "target":
        // In a battle there is no way back to the list, as upstream.
        if (this.battle) {
          this.close();
          return;
        }
        this.view.monsters.destroy();
        this.view = { mode: "browse" };
        break;
      case "message":
        this.advanceMessage(this.view.box);
        break;
    }
  }

  // --- Use ---

  private get party(): Monster[] {
    return this.battle?.party ?? session.player.monsters;
  }

  private chooseItem() {
    const item = this.pages[this.page][this.selected]?.item;
    if (!item) return;
    playSound(MENU_SOUND);
    if (this.store) {
      const { count } = this.pages[this.page][this.selected];
      this.view = { mode: "number", item, picker: new NumberPicker(this, count) };
      return;
    }
    if (this.battle && item.throwable) {
      this.closeBattle({ type: "capture", itemSlug: item.slug });
      return;
    }
    const problem = isTool(item)
      ? toolProblem(item, this.map.facingTile())
      : itemProblem(item, this.party, this.battle ? "combat" : "overworld");
    if (problem) {
      this.refuse(problem);
    } else if (this.battle) {
      this.openTargets(item);
    } else {
      ignoreKeysUntilDrawn(this);
      this.openConfirm(item, 0);
    }
  }

  private refuse(problem: string) {
    const box = new DialogBox(this, [problem]);
    box.start();
    debugBridge.emit("dialog_opened", { text: problem });
    this.view = { mode: "message", box };
  }

  private updateNumber({ item, picker }: View & { mode: "number" }, dt: number) {
    picker.update(dt, true);
    if (picker.result === undefined) return;
    picker.destroy();
    this.view = { mode: "browse" };
    if (picker.result === "back") return;
    this.store!(item.slug, picker.result);
    this.close();
  }

  private openTargets(item: ItemDef) {
    ignoreKeysUntilDrawn(this);
    const monsters = new ItemTargetView(this, this.party, (m) => canUseItem(item, m));
    this.view = { mode: "target", item, monsters };
  }

  private useOn(item: ItemDef, targetIndex: number) {
    if (this.battle) {
      const problem = itemRefusal(this.party[targetIndex]);
      if (problem) {
        if (this.view.mode === "target") this.view.monsters.destroy();
        this.refuse(problem);
        return;
      }
      this.closeBattle({ type: "item", itemSlug: item.slug, targetIndex });
      return;
    }
    const target = this.party[targetIndex];
    const { message, levelUp } = useItem(item, target, session.player.inventory);
    debugBridge.emit("bag_use_item", { item: item.slug, target: target.slug, targetIndex });
    if (levelUp) this.showLevelUp(target, levelUp);
    else this.returnToMap(message);
  }

  private useTool(item: ItemDef) {
    debugBridge.emit("bag_use_item", { item: item.slug });
    this.map.useTool(item);
    this.returnToMap();
  }

  private get map(): OverworldScene {
    return this.scene.get("OverworldScene") as OverworldScene;
  }

  /** The summary stands on the map, which waits below. */
  private showLevelUp(monster: Monster, summary: LevelUpSummary) {
    this.scene.stop("PauseMenuScene");
    this.scene.launch("LevelUpPopupScene", {
      monsterName: monster.name,
      ...summary,
      onDismiss: () => this.returnToMap(),
    });
    this.stop();
  }

  private returnToMap(message?: string) {
    debugBridge.emit("pause_menu_closed", {});
    this.scene.stop("PauseMenuScene");
    this.scene.resume("OverworldScene", { message });
    this.stop();
  }

  private close() {
    if (this.battle) {
      this.closeBattle(null);
      return;
    }
    if (this.previousScene) debugBridge.setScene(this.previousScene);
    if (!this.store) this.scene.resume("PauseMenuScene");
    this.stop();
  }

  private closeBattle(choice: BagChoice | null) {
    const onClose = this.battle!.onClose;
    if (this.previousScene) debugBridge.setScene(this.previousScene);
    this.scene.resume("CombatScene");
    this.stop();
    onClose(choice);
  }

  private stop() {
    this.stopKeys();
    this.scene.stop();
  }

  // --- Drawing ---

  private drawList() {
    this.list.removeAll(true);
    const entries = this.pages[this.page];
    this.pageNumber.setText(`${this.page + 1}/${this.pages.length}`);
    entries.forEach(({ item, count }, i) => {
      const y = LIST.y + i * LIST.rowHeight;
      this.list.add(addText(this, LIST.x, y, `${item.name} x ${count}`, SMALL));
    });
    const entry = entries[this.selected];
    this.picture.setVisible(!!entry);
    this.description.setText(entry?.item.description ?? "");
    if (!entry) return;

    const cursorY = LIST.y + this.selected * LIST.rowHeight;
    this.list.add(addText(this, LIST.x - 8, cursorY, CURSOR_CHAR, SMALL));
    // The picture jumps out of the backpack.
    this.tweens.killTweensOf(this.picture);
    this.picture.setTexture(itemTexture(entry.item)).setY(BACKPACK.y);
    this.tweens.add({ targets: this.picture, y: PICTURE.y, duration: 200 });
  }

  private openConfirm(item: ItemDef, selected: number) {
    if (this.view.mode === "confirm") this.closeConfirm();
    const { x, y, width, height, rowHeight } = CONFIRM;
    const border = this.add
      .nineslice(0, 0, "dialog-border", undefined, width, height, 3, 3, 3, 3)
      .setOrigin(0);
    const labels = CONFIRM_OPTIONS.map((text, i) =>
      addText(this, 15, 5 + i * rowHeight, text, SMALL),
    );
    const cursor = addText(this, 6, 5 + selected * rowHeight, CURSOR_CHAR, SMALL);
    const content = this.add.container(x, y, [border, ...labels, cursor]).setDepth(20);
    this.view = { mode: "confirm", item, selected, content };
  }

  private closeConfirm() {
    if (this.view.mode !== "confirm") return;
    this.view.content.destroy();
    this.view = { mode: "browse" };
  }

  // --- Debug ---

  /** Chooses the option with this index in the open list, as the arrow keys and ENTER would. */
  debugSelectChoice(index: number): void {
    const { view } = this;
    if (view.mode === "browse") {
      if (!this.pages[this.page][index]) return;
      this.selected = index;
      this.drawList();
    } else if (view.mode === "confirm") {
      this.openConfirm(view.item, index);
    } else if (view.mode === "target" && !view.monsters.select(index)) {
      return;
    }
    this.confirm();
  }

  getDebugState(): Record<string, unknown> {
    const { view } = this;
    return {
      bagScreen: {
        mode: view.mode,
        items: this.pages[this.page].map((e) => `${e.item.slug} x ${e.count}`),
        page: this.page,
        pageCount: this.pages.length,
        selected: this.selected,
        targetIndex: view.mode === "target" ? view.monsters.selected : null,
      },
    };
  }
}
