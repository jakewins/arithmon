import type { Scene } from "phaser";
import { playSound } from "../audio";
import { LETTER, OPENING_TIME, openingSize, WindowCanvas, type Rect } from "../event/ui/window";
import { t } from "../i18n";
import { SCREEN_H, SCREEN_W } from "../screen";
import { ArrowRepeat, type ArrowKey, type MenuKey } from "./keys";

// What the PC and the shops show, except the small menus of the PC. Sizes are for the 256x144 screen, from
// baseline/ui/monster-storage and baseline/ui/item-storage.

export const MOVE_SOUND = "sound_menu_select";
export const BLACK = "#000000";
const SHADOW = "#c0c0c0";
const BACKGROUND = "gradient_blue";
export const SCREEN: Rect = { x: 0, y: 0, w: SCREEN_W, h: SCREEN_H };
export const HEADING_LETTER = 6;
export const SMALL_LETTER = 4;
const BORDER = 6;

/**
 * Tells when the player had time to see a new screen. By the clock and not by Phaser's time, which
 * runs late in slow frames: a screen would drop a key that was meant.
 */
export class FirstLook {
  private frames = 0;
  private shownAt = 0;

  /** Call once in each frame. */
  update(): void {
    if (this.frames === 0) this.shownAt = performance.now();
    this.frames++;
  }

  /** The keys that Phaser gives us in the second frame may be from before the first was drawn. */
  get isOver(): boolean {
    return this.frames >= 2 && performance.now() - this.shownAt >= OPENING_TIME * 1000;
  }
}

const FRAME_GAP = { x: 5.6, y: 2.8 };

/** A screen with its own keys. It takes none before the player had time to see it. */
export abstract class PcScreen {
  protected canvas: WindowCanvas;
  protected openFor = 0;
  private firstLook = new FirstLook();
  private repeat: ArrowRepeat;

  constructor(scene: Scene) {
    this.canvas = new WindowCanvas(scene);
    this.repeat = new ArrowRepeat(scene);
  }

  press(key: MenuKey): void {
    if (!this.firstLook.isOver) return;
    if (key === "confirm" || key === "back") {
      this.finish(key);
    } else {
      this.repeat.start(key);
      this.move(key);
    }
  }

  update(dt: number, hasFocus: boolean): void {
    this.openFor += dt;
    this.firstLook.update();
    const arrow = this.repeat.update(dt);
    if (arrow && hasFocus) this.move(arrow);
    this.paint();
  }

  destroy(): void {
    this.canvas.destroy();
  }

  protected abstract move(arrow: ArrowKey): void;
  protected abstract finish(key: "confirm" | "back"): void;
  protected abstract paint(): void;

  protected background({ x, y, w, h }: Rect, zoom: number): void {
    const area = { x: x * zoom, y: y * zoom, w: w * zoom, h: h * zoom };
    this.canvas.picture(BACKGROUND, SCREEN, area);
  }

  /** An empty window with a border around `inner`. */
  protected window(inner: Rect, zoom: number): void {
    const { x, y, w, h } = inner;
    this.background(inner, zoom);
    const outer = {
      x: (x - BORDER) * zoom,
      y: (y - BORDER) * zoom,
      w: (w + 2 * BORDER) * zoom,
      h: (h + 2 * BORDER) * zoom,
    };
    this.canvas.border("borders", outer, zoom);
  }

  protected text(text: string, x: number, y: number, letter: number, zoom: number): void {
    const [left, top] = [Math.round(x * zoom), Math.round(y * zoom)];
    const shadow = Math.floor(zoom / 2);
    this.canvas.text(text, left - shadow, top - shadow, SHADOW, zoom, letter);
    this.canvas.text(text, left, top, BLACK, zoom, letter);
  }

  protected centered(text: string, middle: number, y: number, letter: number, zoom: number): void {
    this.text(text, middle - (text.length * letter) / 2, y, letter, zoom);
  }

  /** The cursor on a page of the phone: around small letters, of this width. */
  protected frame(width: number, middle: number, y: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const area = {
      x: px(middle - width / 2 - FRAME_GAP.x),
      y: px(y - FRAME_GAP.y),
      w: px(width + 2 * FRAME_GAP.x),
      h: px(SMALL_LETTER + 2 * FRAME_GAP.y),
    };
    this.canvas.outline(BLACK, area, zoom);
  }
}

const LIST_ARROW_W = 10;
const LIST_PAD_RIGHT = 4;
/** More rows than this do not fit, so the list scrolls. */
const LIST_ROWS = 13;

/** The boxes, one line each, in a window along the right edge. */
export class BoxList extends PcScreen {
  /** Index of the line that the player chose. */
  result?: number | "back";
  private selected = 0;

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
    const state = `${Math.min(this.openFor, OPENING_TIME)} ${this.selected}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    const longest = Math.max(...this.lines.map((line) => line.length));
    const w = LIST_ARROW_W + longest * LETTER + LIST_PAD_RIGHT;
    const x = SCREEN_W - (w + BORDER) * openingSize(this.openFor);
    const px = (size: number) => Math.round(size * zoom);
    const inner = { x: px(x), y: px(BORDER), w: px(w), h: px(SCREEN_H - 2 * BORDER) };
    const outer = { x: px(x - BORDER), y: 0, w: px(w + 2 * BORDER), h: px(SCREEN_H) };
    this.canvas.fill("#ffffff", inner);
    this.canvas.border("borders", outer, zoom);

    const first = Math.max(0, this.selected + 1 - LIST_ROWS);
    const rows = this.lines.slice(first, first + LIST_ROWS);
    for (const [row, line] of rows.entries()) {
      const y = (SCREEN_H * (row + 1)) / (rows.length + 1) - LETTER / 2;
      this.text(line, x + LIST_ARROW_W, y, LETTER, zoom);
      if (first + row === this.selected) this.canvas.arrow(px(x), px(y - 2), zoom);
    }
  }
}

export interface PageEntry {
  picture: { key: string; frame: Rect };
  label: string;
  /** A line between the picture and the label: a level, and a bar that is filled up to `share`. */
  health?: { level: string; share: number };
}

/** Where the parts of an entry are, from its top. */
interface EntryLayout {
  picture: number;
  frame: { w: number; h: number };
  labelY: number;
  /** From the label to the line around it. */
  labelGap: { x: number; y: number };
  height: number;
}

export const MONSTER_LAYOUT: EntryLayout = {
  picture: 40,
  frame: { w: 42.4, h: 41.4 },
  labelY: 50.8,
  labelGap: { x: 5.6, y: 2.8 },
  height: 55.8,
};
export const ITEM_LAYOUT: EntryLayout = {
  picture: 24,
  frame: { w: 26.8, h: 25 },
  labelY: 26.6,
  labelGap: { x: 2, y: 1 },
  height: 31.6,
};

const HEALTH = { y: 42.6, gap: 5, bar: { w: 30, h: 4 }, middle: 3, color: "#37ae52" };
const COLUMNS = 3;
/** Entries scroll below the heading. Upstream's touch the heading and run under it. */
const PAGE_TOP = 8.2;
const PAGE_H = SCREEN_H - PAGE_TOP;
const PAGE_BAR_W = 4;

/** A full page of pictures in three columns. The cursor stops on each picture and on each label. */
export class StoragePage extends PcScreen {
  result?: { entry: number; part: "picture" | "label" } | "back";
  /** Two for each entry: its picture and its label. */
  private stop = 0;
  private scroll = 0;
  private version = 0;
  private heading = "";
  private entries: PageEntry[] = [];

  constructor(
    scene: Scene,
    private layout: EntryLayout,
  ) {
    super(scene);
  }

  /** Show these entries. The cursor stays at its place if that is still there. */
  show(heading: string, entries: PageEntry[]): void {
    this.heading = heading;
    this.entries = entries;
    if (this.stop >= 2 * entries.length) this.stop = 2 * entries.length - 2;
    this.version++;
    this.scrollToCursor();
  }

  protected finish(key: "confirm" | "back"): void {
    const part = this.stop % 2 === 0 ? "picture" : "label";
    this.result ??= key === "back" ? "back" : { entry: this.stop >> 1, part };
  }

  protected move(arrow: ArrowKey): void {
    const count = 2 * this.entries.length;
    if (arrow === "up" || arrow === "down") {
      this.stop = (this.stop + (arrow === "up" ? count - 1 : 1)) % count;
      playSound(MOVE_SOUND);
    } else {
      this.stop = this.stopInNextColumn(arrow === "left" ? -1 : 1);
    }
    this.scrollToCursor();
  }

  /** Keeps the row. A column that is too short for it gives its first entry. */
  private stopInNextColumn(step: 1 | -1): number {
    const height = 2 * this.rowCount();
    const columns = Math.ceil((2 * this.entries.length) / height);
    const column = (Math.floor(this.stop / height) + step + columns) % columns;
    const stop = column * height + (this.stop % height);
    return stop < 2 * this.entries.length ? stop : column * height;
  }

  private rowCount(): number {
    return Math.ceil(this.entries.length / COLUMNS);
  }

  private pageHeight(): number {
    return this.rowCount() * this.layout.height;
  }

  private scrollToCursor(): void {
    const { height } = this.layout;
    const top = ((this.stop >> 1) % this.rowCount()) * height;
    const spare = Math.max(0, this.pageHeight() - PAGE_H);
    this.scroll = Math.min(spare, top, Math.max(this.scroll, top + height - PAGE_H));
  }

  protected paint(): void {
    const state = `${this.version} ${this.stop} ${this.scroll}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    this.background(SCREEN, zoom);
    this.text(this.heading, 1, 1, HEADING_LETTER, zoom);

    const isScrolling = this.pageHeight() > PAGE_H;
    const width = isScrolling ? SCREEN_W - PAGE_BAR_W : SCREEN_W - 3;
    const top = isScrolling ? PAGE_TOP : PAGE_TOP + (PAGE_H - this.pageHeight()) / 2 - 1.6;
    const area = { x: 0, y: PAGE_TOP * zoom, w: SCREEN_W * zoom, h: PAGE_H * zoom };
    this.canvas.clipped(area, () => {
      for (const [i, entry] of this.entries.entries()) {
        const middle = ((Math.floor(i / this.rowCount()) + 0.5) * width) / COLUMNS;
        const y = top + (i % this.rowCount()) * this.layout.height - this.scroll;
        if (y + this.layout.height < PAGE_TOP || y > SCREEN_H) continue;
        this.drawEntry(entry, i, middle, y, width / COLUMNS, zoom);
      }
    });
    if (isScrolling) this.drawScrollBar(zoom);
  }

  private drawEntry(
    { picture, label, health }: PageEntry,
    index: number,
    middle: number,
    y: number,
    width: number,
    zoom: number,
  ): void {
    const { frame, picture: size, labelY, labelGap } = this.layout;
    const px = (length: number) => Math.round(length * zoom);
    const box = { x: px(middle - frame.w / 2), y: px(y), w: px(frame.w), h: px(frame.h) };
    this.canvas.picture(picture.key, picture.frame, {
      x: px(middle - size / 2),
      y: px(y + (frame.h - size) / 2),
      w: px(size),
      h: px(size),
    });
    if (this.stop === 2 * index) this.canvas.outline(BLACK, box, zoom);
    if (health) this.drawHealth(health, middle, y + HEALTH.y, zoom);

    // Upstream refuses to open the locker if a name is too long for its column. Ours gets smaller.
    const letter = Math.min(SMALL_LETTER, (width - 2 * labelGap.x) / label.length);
    const labelW = label.length * letter;
    this.centered(label, middle, y + labelY, letter, zoom);
    if (this.stop !== 2 * index + 1) return;
    const line = {
      x: px(middle - labelW / 2 - labelGap.x),
      y: px(y + labelY - labelGap.y),
      w: px(labelW + 2 * labelGap.x),
      h: px(SMALL_LETTER + 2 * labelGap.y),
    };
    this.canvas.outline(BLACK, line, zoom);
  }

  private drawHealth(
    { level, share }: { level: string; share: number },
    middle: number,
    y: number,
    zoom: number,
  ): void {
    const { bar, gap, color } = HEALTH;
    const levelW = level.length * SMALL_LETTER;
    const left = middle + HEALTH.middle - (levelW + gap + bar.w) / 2;
    this.text(level, left, y, SMALL_LETTER, zoom);
    const px = (length: number) => Math.round(length * zoom);
    const area = { x: px(left + levelW + gap), y: px(y), w: px(bar.w), h: px(bar.h) };
    this.canvas.fill("#ffffff", area);
    this.canvas.fill(color, { ...area, w: Math.round(area.w * share) });
    this.canvas.outline(BLACK, area, zoom);
    const percent = `${(share * 100).toFixed(1)} %`;
    this.centered(percent, left + levelW + gap + bar.w / 2, y, SMALL_LETTER, zoom);
  }

  private drawScrollBar(zoom: number): void {
    const bar = {
      x: (SCREEN_W - PAGE_BAR_W) * zoom,
      y: PAGE_TOP * zoom,
      w: PAGE_BAR_W * zoom,
      h: PAGE_H * zoom,
    };
    const share = PAGE_H / this.pageHeight();
    const from = bar.y + (this.scroll / this.pageHeight()) * bar.h;
    this.canvas.fill("#edf6f8", bar);
    this.canvas.fill("#c5e8ea", { ...bar, y: from, h: share * bar.h });
  }
}

/** Upstream names the button "A". Our keyboard has none. */
export function pickerHelp(): string[] {
  return t("number_picker_instructions").replace("A:", "Space:").split("\n");
}

const PICKER: Rect = { x: 64, y: 36, w: 128, h: 72 };

interface NumberPickerOptions {
  title?: string;
  min?: number;
  step?: number;
}

/** Asks for a number up to `max`. */
export class NumberPicker extends PcScreen {
  result?: number | "back";
  protected count: number;
  private title: string;
  private min: number;
  private step: number;

  constructor(
    scene: Scene,
    private max: number,
    { title = t("select_number"), min = 1, step = 1 }: NumberPickerOptions = {},
  ) {
    super(scene);
    this.title = title;
    this.min = this.count = min;
    this.step = step;
  }

  protected finish(key: "confirm" | "back"): void {
    this.result ??= key === "back" ? "back" : this.count;
  }

  protected move(arrow: ArrowKey): void {
    if (arrow === "up" || arrow === "down") return playSound(MOVE_SOUND);
    const count = this.count + (arrow === "right" ? this.step : -this.step);
    if (count >= this.min && count <= this.max) this.count = count;
  }

  protected paint(): void {
    this.canvas.paint(`${this.count}`, (zoom) => this.draw(zoom));
  }

  protected draw(zoom: number): void {
    const { x, y } = PICKER;
    this.window(PICKER, zoom);
    this.text(this.title, x + 1, y + 1, HEADING_LETTER, zoom);

    const middle = SCREEN_W / 2;
    const number = String(this.count);
    const toSign = (number.length * HEADING_LETTER) / 2 + 10.6;
    this.centered("-", middle - toSign, y + 24.5, LETTER, zoom);
    this.centered(number, middle, y + 24, HEADING_LETTER, zoom);
    this.centered("+", middle + toSign, y + 24.5, LETTER, zoom);
    for (const [row, line] of pickerHelp().entries()) {
      this.centered(line, middle + 2.6, y + 36.4 + row * 8, SMALL_LETTER, zoom);
    }
  }
}
