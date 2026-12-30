import { SCREEN_W, SCREEN_H } from "../../screen";
import { LETTER, OPENING_TIME, WindowCanvas } from "./window";

// Sizes from upstream/tuxemon/states/choice_state.py and menu/theme.py, for the 256x144 screen.
const BORDER = 6;
const ARROW_W = 6;
const PAD_X = 4;
const PAD_Y = 2;
const ROW_H = LETTER + 2 * PAD_Y;
const SCROLL_BAR_W = 4;
const MAX_H = SCREEN_H * 0.8;
/** A longer list gets a scroll bar. */
const MAX_WITHOUT_SCROLL = 13;
/** A held arrow key moves the cursor on each frame after this many seconds. */
const REPEAT_DELAY = 0.5;

// Key codes, because the Phaser global is not there when the module loads.
const KEYS = { up: 38, down: 40, escape: 27, x: 88, backspace: 8 };
type KeyName = keyof typeof KEYS;

/** The list that a choice action shows. The player picks an option or cancels. */
export class ChoiceMenu {
  selected = 0;
  /** Set when the menu is finished. */
  result?: "chosen" | "cancelled";

  private canvas: WindowCanvas;
  private keys: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private wasDown = new Set<KeyName>();
  private heldFor = 0;
  private openFor = 0;
  private scrollRows = 0;
  private maxLetters: number;

  constructor(
    scene: Phaser.Scene,
    private labels: string[],
  ) {
    this.maxLetters = Math.max(...labels.map((label) => label.length));
    this.canvas = new WindowCanvas(scene);
    const keyboard = scene.input.keyboard!;
    this.keys = {
      up: keyboard.addKey(KEYS.up),
      down: keyboard.addKey(KEYS.down),
      escape: keyboard.addKey(KEYS.escape),
      x: keyboard.addKey(KEYS.x),
      backspace: keyboard.addKey(KEYS.backspace),
    };
  }

  update(dt: number, confirmPressed: boolean): void {
    const pressed = this.readKeys();
    if (this.openFor < OPENING_TIME) {
      this.openFor += dt;
    } else if (confirmPressed) {
      this.result = "chosen";
    } else if (pressed.has("escape") || pressed.has("x") || pressed.has("backspace")) {
      this.result = "cancelled";
    } else {
      this.moveCursor(pressed, dt);
    }
    const state = `${Math.min(this.openFor, OPENING_TIME)} ${this.selected} ${this.scrollRows}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  destroy(): void {
    this.canvas.destroy();
  }

  /** The keys that went down since the last frame. */
  private readKeys(): Set<KeyName> {
    const down = new Set((Object.keys(KEYS) as KeyName[]).filter((name) => this.keys[name].isDown));
    const pressed = new Set([...down].filter((name) => !this.wasDown.has(name)));
    this.wasDown = down;
    return pressed;
  }

  private moveCursor(pressed: Set<KeyName>, dt: number): void {
    const step = this.wasDown.has("down") ? 1 : this.wasDown.has("up") ? -1 : 0;
    const isNew = pressed.has("down") || pressed.has("up");
    this.heldFor = step === 0 || isNew ? 0 : this.heldFor + dt;
    if (step === 0 || (!isNew && this.heldFor < REPEAT_DELAY)) return;

    const count = this.labels.length;
    this.selected = (this.selected + step + count) % count;
    if (count <= MAX_WITHOUT_SCROLL) return;
    const firstToShowSelected = this.selected + 1 - MAX_H / ROW_H;
    this.scrollRows = Math.min(this.selected, Math.max(this.scrollRows, firstToShowSelected));
  }

  private draw(zoom: number): void {
    const contentH = this.labels.length * ROW_H * zoom;
    const full = {
      w: (ARROW_W + 2 * PAD_X + this.maxLetters * LETTER) * zoom,
      h: Math.min(contentH, Math.floor(MAX_H * zoom)),
    };
    const progress = 1 - (1 - Math.min(1, this.openFor / OPENING_TIME)) ** 5;
    const size = Math.max(0.01, Math.sin((progress * Math.PI) / 2));
    const [w, h] = [Math.floor(full.w * size), Math.floor(full.h * size)];
    const x = (SCREEN_W * zoom - w) >> 1;
    const y = (SCREEN_H * zoom - h) >> 1;
    const edge = BORDER * zoom;

    this.canvas.fill("#ffffff", { x, y, w, h });
    const outer = { x: x - edge, y: y - edge, w: w + 2 * edge, h: h + 2 * edge };
    this.canvas.border("borders", outer, zoom);
    this.canvas.clipped({ x, y, w, h }, () => {
      const scroll = Math.round(this.scrollRows * ROW_H * zoom);
      // Upstream's rows start one screen pixel below the top.
      const rowTop = (row: number) => y + 1 + row * ROW_H * zoom - scroll;
      this.canvas.arrow(x, rowTop(this.selected), zoom);
      for (const [row, label] of this.labels.entries()) this.drawLabel(label, x, rowTop(row), zoom);
      if (this.labels.length <= MAX_WITHOUT_SCROLL) return;

      const bar = { x: x + w - SCROLL_BAR_W * zoom, y, w: SCROLL_BAR_W * zoom, h };
      const sliderH = Math.floor((h * h) / contentH);
      const sliderY = y + Math.floor((scroll / (contentH - h)) * (h - sliderH));
      this.canvas.fill("#edf6f8", bar);
      this.canvas.fill("#c5e8ea", { ...bar, y: sliderY, h: sliderH });
    });
  }

  private drawLabel(label: string, menuX: number, rowY: number, zoom: number): void {
    const x = menuX + (ARROW_W + PAD_X) * zoom;
    const y = rowY + PAD_Y * zoom;
    const shadow = Math.floor(zoom / 2);
    const area = { x, y, w: label.length * LETTER * zoom, h: LETTER * zoom };
    this.canvas.clipped(area, () => {
      this.canvas.text(label, x - shadow, y - shadow, "#c0c0c0", zoom);
      this.canvas.text(label, x, y, "#000000", zoom);
    });
  }
}
