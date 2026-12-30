import type { Scene } from "phaser";
import { playSound } from "../audio";
import { wrapLines } from "../event/ui/dialogBox";
import { LETTER, type Rect } from "../event/ui/window";
import { t } from "../i18n";
import type { Offer } from "../item/shop";
import { SCREEN_H, SCREEN_W } from "../screen";
import type { ArrowKey } from "./keys";
import {
  HEADING_LETTER,
  MOVE_SOUND,
  NumberPicker,
  PcScreen,
  pickerHelp,
  SMALL_LETTER,
} from "./pcScreens";

// Sizes are for the 256x144 screen, from baseline/ui/shop and baseline/ui/monster-shop.

/** Smaller than the one at the PC, as upstream. */
const PICKER: Rect = { x: 70.4, y: 39.6, w: 115.2, h: 64.8 };
const CHOICE: Rect = { x: 77, y: 43, w: 102, h: 58 };
const CHOICE_ROW = { middle: 130.5, y: 64.6, height: 9, arrow: 17 };

/** Asks whether the player wants to buy or to sell. */
export class ShopChoice extends PcScreen {
  /** Index of the line that the player chose. */
  result?: number | "back";
  selected = 0;

  constructor(
    scene: Scene,
    private lines: string[],
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    this.result ??= key === "back" ? "back" : this.selected;
  }

  protected move(arrow: ArrowKey): void {
    if (arrow === "left" || arrow === "right") return;
    const count = this.lines.length;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.selected}`, (zoom) => {
      this.window(CHOICE, zoom);
      const { middle, height, arrow } = CHOICE_ROW;
      for (const [row, line] of this.lines.entries()) {
        const y = CHOICE_ROW.y + row * height;
        this.centered(line, middle, y, LETTER, zoom);
        if (row !== this.selected) continue;
        const left = middle - (line.length * LETTER) / 2;
        this.canvas.arrow(
          Math.round((left - arrow + 7) * zoom),
          Math.round((y - 2.4) * zoom),
          zoom,
        );
      }
    });
  }
}

const PAGE_SIZE = 11;
const ROWS = { x: 104.4, y: 12.2, height: 7, right: 243 };
const CURSOR = { x: 98.4, y: 10 };
const PICTURE = { x: 40.8, y: 64.8 };
const DESCRIPTION = { x: 3, y: 106, height: 5.2, letters: 50 };

/** What the list shows of an offer. */
export interface OfferLine {
  offer: Offer;
  picture: { key: string; size: number };
}

/** What the player can buy or sell: a list with a picture and a text of the chosen line. */
export class ShopList extends PcScreen {
  /** The offer that the player chose. */
  result?: Offer | "back";
  private page = 0;
  private selected = 0;
  private version = 0;
  private lines: OfferLine[] = [];

  /** Show these lines. The cursor stays at its place if that is still there. */
  show(lines: OfferLine[]): void {
    this.lines = lines;
    this.version++;
    this.turnTo(this.page);
  }

  get chosen(): Offer | undefined {
    return this.rows()[this.selected]?.offer;
  }

  private rows(): OfferLine[] {
    return this.lines.slice(this.page * PAGE_SIZE, (this.page + 1) * PAGE_SIZE);
  }

  private turnTo(page: number): void {
    const last = Math.max(0, Math.ceil(this.lines.length / PAGE_SIZE) - 1);
    this.page = Math.max(0, Math.min(page, last));
    this.selected = Math.max(0, Math.min(this.selected, this.rows().length - 1));
  }

  protected finish(key: "confirm" | "back"): void {
    if (key === "confirm" && this.chosen) playSound(MOVE_SOUND);
    this.result ??= key === "back" ? "back" : this.chosen;
  }

  protected move(arrow: ArrowKey): void {
    if (arrow === "left" || arrow === "right") {
      this.turnTo(this.page + (arrow === "left" ? -1 : 1));
      return;
    }
    const count = this.rows().length;
    if (count === 0) return;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    const state = `${this.version} ${this.page} ${this.selected}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const screen = { x: 0, y: 0, w: SCREEN_W, h: SCREEN_H };
    this.canvas.picture("item_menu_bg", screen, { ...screen, w: px(SCREEN_W), h: px(SCREEN_H) });
    for (const [row, { offer }] of this.rows().entries()) {
      const label = offerLabel(offer);
      // Upstream's longest names run out of the panel. Ours get smaller.
      const letter = Math.min(LETTER, (ROWS.right - ROWS.x) / label.length);
      const y = ROWS.y + row * ROWS.height + (LETTER - letter) / 2;
      this.text(label, ROWS.x, y, letter, zoom);
    }
    const line = this.rows()[this.selected];
    if (!line) return;
    this.canvas.arrow(px(CURSOR.x), px(CURSOR.y + this.selected * ROWS.height), zoom);

    const { key, size } = line.picture;
    const frame = { x: 0, y: 0, w: size, h: size };
    const [left, top] = [px(PICTURE.x - size / 2), px(PICTURE.y - size / 2)];
    this.canvas.picture(key, frame, { x: left, y: top, w: px(size), h: px(size) });

    const text = wrapLines(line.offer.description, DESCRIPTION.letters);
    for (const [row, words] of text.entries()) {
      const y = DESCRIPTION.y + row * DESCRIPTION.height;
      this.text(words, DESCRIPTION.x, y, LETTER, zoom);
    }
  }
}

function moneyText(amount: number): string {
  return `$${String(amount).padStart(4)}`;
}

function offerLabel({ name, price, count, level, type }: Offer): string {
  if (type === "monster") return `${moneyText(price)} lv.${level} ${name}`;
  return `${moneyText(price)} ${name}${count === undefined ? "" : ` x ${count}`}`;
}

/** The answer to "how many?" in a shop, with the player's money and the price of them all. */
export class TradePicker extends NumberPicker {
  constructor(
    scene: Scene,
    /** 0 if the player has too little money for one. The number then stays at 1. */
    private most: number,
    private each: number,
    private wallet: number,
  ) {
    super(scene, Math.max(1, most));
  }

  get number(): number {
    return this.count;
  }

  protected draw(zoom: number): void {
    const middle = 131;
    this.window(PICKER, zoom);
    this.text(t("select_number"), PICKER.x + 1, PICKER.y - 0.2, HEADING_LETTER, zoom);
    const lines = [`${t("wallet")}: ${moneyText(this.wallet)}`, ...pickerHelp()];
    for (const [row, line] of lines.entries()) {
      this.centered(line, middle, 50 + row * 8, SMALL_LETTER, zoom);
    }

    const number = `x ${this.count}`;
    const toSign = (number.length * HEADING_LETTER) / 2 + 11;
    const left = middle - 3;
    this.centered("-", left - toSign, 84.5, LETTER, zoom);
    this.centered(number, left, 84, HEADING_LETTER, zoom);
    this.centered("+", left + toSign, 84.5, LETTER, zoom);

    const total = this.most > 0 ? moneyText(this.count * this.each) : t("shop_buy_too_expensive");
    this.centered(total, middle, 96, SMALL_LETTER, zoom);
  }
}
