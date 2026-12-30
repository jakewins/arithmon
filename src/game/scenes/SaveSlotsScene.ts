import { Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { deleteSave, loadGame, readSlot, SAVE_SLOTS, type SlotContent } from "../save";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { addText, SMALL } from "../ui/textStyle";
import type { OverworldScene } from "./OverworldScene";

// The save screen and the load screen, as upstream/tuxemon/states/save_and_load.py.
// Places and sizes are measured in baseline/ui/save-and-load.

const BORDER_TEXTURE = "borders";
const BORDER = 6;
const ARROW_TEXTURE = "menu-arrow";
const BACKGROUND = 0xf8f8f8;
const OPENING_MS = 200;
/** A window starts at this share of its size. */
const OPENING_SIZE = 0.1;

const LIST = { x: 14, y: 22, w: 229, h: 101 };
const ROWS_PER_PAGE = 3;
const ROW_X = 31;
const ROW_YS = [33, 62, 91];
const ROW_H = 24;
const PICTURE = { x: 72, w: 43, h: 24 };
const DETAILS_X = 133;
const LINE_H = 10;
const PAGE_LABEL = { x: 218, y: 107 };

const QUESTION = { x: 92, y: 52, w: 72, h: 39 };
const ANSWERS = ["overwrite", "keep", "delete"] as const;
const ANSWER_H = 9;

/** Upstream is silent for a page turn, for "back", and for an answer to the question. */
const MENU_SOUND = "sound_menu_select";

const MESSAGE = { x: 26, y: 108, w: 205, h: 36 };

/** For texture keys. */
let pictureCount = 0;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SaveSlotsData {
  mode: "save" | "load";
  /** The paused scene that opened this one. */
  opener: "PauseMenuScene" | "TitleScene";
  /** The map without menus, as a data URL, to keep in the save. */
  screenshot?: string;
}

export class SaveSlotsScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private opened!: SaveSlotsData;
  private slots: SlotContent[] = [];
  /** Index in `slots`. */
  private selected = 0;
  private page = 0;
  private list?: Phaser.GameObjects.Container;
  private view: "list" | "question" | "message" = "list";
  /** What a key does now. Nothing while a window opens. */
  private onKey: ((key: MenuKey) => void) | null = null;
  private stopKeys = () => {};

  constructor() {
    super("SaveSlotsScene");
  }

  init(data: SaveSlotsData) {
    this.opened = data;
    this.slots = SAVE_SLOTS.map(readSlot);
    this.selected = 0;
    this.page = 0;
    this.list = undefined;
    this.onKey = null;
  }

  preload() {
    this.load.image(BORDER_TEXTURE, "assets/ui/borders/borders.png");
    this.load.image(ARROW_TEXTURE, "assets/ui/arrow.png");
  }

  create() {
    const previous = debugBridge.getActiveScene();
    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "SaveSlotsScene" });
    this.events.once("shutdown", () => {
      if (previous) debugBridge.setScene(previous);
      debugBridge.emit("scene_stopped", { scene: "SaveSlotsScene" });
    });

    this.stopKeys = onMenuKey(this, (key) => this.onKey?.(key));

    this.view = "list";
    this.openWindow(LIST, () => {
      this.drawList();
      this.onKey = (key) => this.pressInList(key);
    });
  }

  // --- The list of slots ---

  private pressInList(key: MenuKey): void {
    switch (key) {
      case "up":
        return this.moveCursor(-1);
      case "down":
        return this.moveCursor(1);
      case "left":
        return this.page > 0 ? this.showPage(this.page - 1) : this.moveCursor(-1);
      case "right":
        return this.page < this.pageCount() - 1 ? this.showPage(this.page + 1) : this.moveCursor(1);
      case "confirm":
        return this.chooseSlot();
      case "back":
        return this.close();
    }
  }

  private canChoose(index: number): boolean {
    return this.opened.mode === "save" || this.slots[index].state === "used";
  }

  /** Indexes in `slots`. */
  private rowsOnPage(): number[] {
    const first = this.page * ROWS_PER_PAGE;
    return Array.from({ length: ROWS_PER_PAGE }, (_, row) => first + row);
  }

  /**
   * Upstream's load screen counts only the used slots, so a save alone in slot 4 is out of reach.
   * Ours has each page up to the last used slot.
   */
  private pageCount(): number {
    const last = Math.max(0, ...[...this.slots.keys()].filter((index) => this.canChoose(index)));
    return Math.floor(last / ROWS_PER_PAGE) + 1;
  }

  /** Go to the next slot on this page that the player can choose, and around at the end. */
  private moveCursor(step: 1 | -1): void {
    playSound(MENU_SOUND);
    const rows = this.rowsOnPage();
    const from = rows.indexOf(this.selected);
    for (let i = 1; i <= rows.length; i++) {
      const index = rows[(from + step * i + rows.length * i) % rows.length];
      if (!this.canChoose(index)) continue;
      this.selected = index;
      break;
    }
    this.drawList();
  }

  private showPage(page: number): void {
    this.page = page;
    const rows = this.rowsOnPage();
    this.selected = rows.find((index) => this.canChoose(index)) ?? rows[0];
    this.drawList();
  }

  private chooseSlot(): void {
    playSound(MENU_SOUND);
    if (!this.canChoose(this.selected)) return;
    if (this.opened.mode === "load") this.loadSlot();
    else if (this.slots[this.selected].state === "empty") this.save();
    else this.ask();
  }

  private drawList(): void {
    this.list?.destroy();
    const list = this.add.container();
    this.list = list;

    for (const [row, index] of this.rowsOnPage().entries()) {
      const slot = this.slots[index];
      const y = ROW_YS[row];
      const label = slot.state === "empty" ? t("empty_slot") : `${t("slot")} ${SAVE_SLOTS[index]}`;
      list.add(this.addLine(ROW_X, y + LINE_H - 1, label));
      if (slot.state === "used") {
        list.add(this.addLine(DETAILS_X, y, slot.name));
        if (slot.time) list.add(this.addLine(DETAILS_X, y + LINE_H, slot.time));
        if (slot.screenshot) void this.drawPicture(list, slot.screenshot, y);
      }
    }
    list.add(this.addLine(PAGE_LABEL.x, PAGE_LABEL.y, this.pageLabel()));
    if (this.slots.some((_, i) => this.canChoose(i))) {
      const y = ROW_YS[this.selected % ROWS_PER_PAGE] + ROW_H / 2;
      list.add(this.add.image(ROW_X, y, ARROW_TEXTURE).setOrigin(1, 0.5));
    }
  }

  private pageLabel(): string {
    return `${this.page + 1}/${this.pageCount()}`;
  }

  /** The browser scales the picture down, because WebGL would leave out most of its pixels. */
  private async drawPicture(
    list: Phaser.GameObjects.Container,
    screenshot: string,
    y: number,
  ): Promise<void> {
    const source = new Image();
    source.src = screenshot;
    try {
      await source.decode();
    } catch {
      return; // A save without a good picture is still a good save.
    }
    if (!list.active) return;
    const key = `save-picture-${pictureCount++}`;
    const texture = this.textures.createCanvas(key, PICTURE.w, PICTURE.h)!;
    texture.context.imageSmoothingQuality = "high";
    texture.context.drawImage(source, 0, 0, PICTURE.w, PICTURE.h);
    texture.refresh();
    const picture = this.add.image(PICTURE.x, y, key).setOrigin(0);
    picture.once("destroy", () => this.textures.remove(key));
    list.add(picture);
  }

  // --- Overwrite, keep or delete ---

  private ask(): void {
    this.view = "question";
    let answer = 0;
    this.onKey = null;
    const window = this.openWindow(QUESTION, () => {
      const lines = ANSWERS.map((key, i) => {
        const y = QUESTION.y + BORDER + 2 + i * ANSWER_H;
        return this.addLine(QUESTION.x + 16, y, t(key).toUpperCase());
      });
      const arrow = this.add.image(QUESTION.x + 12, 0, ARROW_TEXTURE).setOrigin(1, 0.5);
      window.add([...lines, arrow]);
      const moveArrow = () => arrow.setY(QUESTION.y + BORDER + 6 + answer * ANSWER_H);
      moveArrow();

      this.onKey = (key) => {
        if (key === "up" || key === "down") {
          const step = key === "up" ? ANSWERS.length - 1 : 1;
          answer = (answer + step) % ANSWERS.length;
          playSound(MENU_SOUND);
          moveArrow();
        } else if (key === "back" || key === "confirm") {
          window.destroy();
          this.view = "list";
          this.onKey = (next) => this.pressInList(next);
          if (key === "confirm") this.answer(ANSWERS[answer]);
        }
      };
    });
  }

  private answer(answer: (typeof ANSWERS)[number]): void {
    switch (answer) {
      case "overwrite":
        return this.save();
      case "keep":
        return;
      case "delete":
        deleteSave(SAVE_SLOTS[this.selected]);
        this.slots = SAVE_SLOTS.map(readSlot);
        this.showPage(this.page);
    }
  }

  // --- What the screen is for ---

  private save(): void {
    const slot = SAVE_SLOTS[this.selected];
    const world = this.scene.get("OverworldScene") as OverworldScene;
    const saved = world.saveHere(slot, this.opened.screenshot);
    debugBridge.emit("game_saved", { slot, saved });

    this.view = "message";
    this.children.removeAll(true);
    this.list = undefined;
    this.onKey = null;
    const text = t(saved ? "save_success" : "save_failure");
    const window = this.openWindow(MESSAGE, () => {
      window.add(this.addLine(MESSAGE.x + BORDER, MESSAGE.y + BORDER, text));
      this.onKey = (key) => {
        if (key === "confirm") this.close();
      };
    });
  }

  private loadSlot(): void {
    if (!loadGame(SAVE_SLOTS[this.selected])) return;
    this.stopKeys();
    this.scene.stop(this.opened.opener);
    // Without data, Phaser would use the data of the last start and not the saved place.
    this.scene.start("OverworldScene", {});
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
    this.scene.resume(this.opened.opener);
  }

  /** `top` is where the letters start. The font has empty rows above them. */
  private addLine(x: number, top: number, text: string): Phaser.GameObjects.Text {
    return addText(this, x, top - 4, text, SMALL);
  }

  /** Grow a window from its center, as upstream's PopUpMenu, and then call `onOpen`. */
  private openWindow({ x, y, w, h }: Rect, onOpen: () => void): Phaser.GameObjects.Container {
    const [centerX, centerY] = [x + w / 2, y + h / 2];
    const slices = [BORDER, BORDER, BORDER, BORDER] as const;
    const border = this.add.nineslice(centerX, centerY, BORDER_TEXTURE, undefined, w, h, ...slices);
    const background = this.add.rectangle(centerX, centerY, w, h, BACKGROUND);
    const resize = (share: number) => {
      const [width, height] = [w, h].map((side) => Math.max(2 * BORDER, Math.round(side * share)));
      background.setSize(width - 2 * BORDER, height - 2 * BORDER).setOrigin(0.5);
      border.setSize(width, height);
    };
    resize(OPENING_SIZE);
    this.tweens.addCounter({
      from: OPENING_SIZE,
      to: 1,
      duration: OPENING_MS,
      onUpdate: (tween) => resize(tween.getValue() ?? 1),
      onComplete: onOpen,
    });
    return this.add.container(0, 0, [border, background]);
  }

  // --- Debug ---

  getDebugState(): Record<string, unknown> {
    return {
      saveSlots: {
        mode: this.opened.mode,
        view: this.view,
        ready: this.onKey !== null,
        slot: SAVE_SLOTS[this.selected],
        page: this.pageLabel(),
        slots: this.slots.map(({ state }) => state),
      },
    };
  }

  debugSetInteract(): void {
    this.onKey?.("confirm");
  }

  debugIsBlocking(): boolean {
    return this.onKey === null;
  }
}

/**
 * Take a picture of the map for a save. Call this in the create of the pause menu.
 * The menu stays away for one frame, so that it is not in the picture.
 */
export function takeScreenshot(menu: Scene, onTaken: (dataUrl: string) => void): void {
  menu.scene.setVisible(false);
  menu.game.events.once("postrender", () => menu.scene.setVisible(true));
  menu.renderer.snapshot((image) => {
    if (image instanceof HTMLImageElement) onTaken(image.src);
  });
}
