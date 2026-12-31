import { playSound } from "../../audio";
import { SCREEN_W, SCREEN_H } from "../../screen";
import { ArrowRepeat, ignoreKeysUntilDrawn, isTooEarly, loseArrow } from "../../ui/keys";
import { LETTER, OPENING_TIME, openingSize, openingStep, WindowCanvas } from "./window";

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

// Key codes, because the Phaser global is not there when the module loads.
const KEYS = { up: 38, down: 40, space: 32, z: 90, enter: 13, escape: 27, x: 88, backspace: 8 };
type KeyName = keyof typeof KEYS;

/** The list that a choice action shows. The player picks an option or cancels. */
export class ChoiceMenu {
  selected = 0;
  /** Set when the menu is finished. */
  result?: "chosen" | "cancelled";

  private canvas: WindowCanvas;
  private keys = {} as Record<KeyName, Phaser.Input.Keyboard.Key>;
  /** The keys that went down since the last frame, also if they are up again. */
  private presses: KeyName[] = [];
  private removeListeners: (() => void)[] = [];
  /**
   * Only for an arrow pressed in this menu. Upstream also moves on with one held from walking, but
   * then a child who walks up to a question can choose the wrong answer.
   */
  private repeat: ArrowRepeat;
  private openFor = 0;
  private scrollRows = 0;
  private maxLetters: number;

  constructor(
    private scene: Phaser.Scene,
    private labels: string[],
    private canCancel = true,
  ) {
    this.maxLetters = Math.max(...labels.map((label) => label.length));
    this.canvas = new WindowCanvas(scene);
    this.repeat = new ArrowRepeat(scene);
    const keyboard = scene.input.keyboard!;
    for (const name of Object.keys(KEYS) as KeyName[]) {
      this.keys[name] = keyboard.addKey(KEYS[name]);
      this.listen(name);
    }
  }

  /** Without focus, another screen is on top and gets the keys. */
  update(dt: number, hasFocus: boolean, confirmPressed: boolean): void {
    const presses = this.presses.splice(0);
    if (this.openFor < OPENING_TIME) {
      if (presses.includes("up") || presses.includes("down")) loseArrow();
      this.openFor += openingStep(this.scene, dt);
      if (this.openFor >= OPENING_TIME) ignoreKeysUntilDrawn(this.scene);
    } else if (hasFocus) {
      for (const name of presses) this.press(name);
      const arrow = this.repeat.update(dt);
      if (arrow && !this.result) this.moveBy(arrow === "up" ? -1 : 1);
      // Presses that do not come from the keyboard, such as those of the debug bridge.
      if (confirmPressed) this.result ??= "chosen";
    }
    if (!hasFocus) this.repeat.stop();
    const state = `${Math.min(this.openFor, OPENING_TIME)} ${this.selected} ${this.scrollRows}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  destroy(): void {
    for (const remove of this.removeListeners) remove();
    this.canvas.destroy();
  }

  private listen(name: KeyName): void {
    // In a slow frame Phaser can send the same event more than once (STORY-0544).
    const handled = new WeakSet<KeyboardEvent>();
    const onDown = (_key: Phaser.Input.Keyboard.Key, event: KeyboardEvent) => {
      if (event.repeat || handled.has(event)) return;
      handled.add(event);
      if (isTooEarly(event)) return;
      this.presses.push(name);
    };
    this.keys[name].on("down", onDown);
    this.removeListeners.push(() => this.keys[name].off("down", onDown));
  }

  /** In the order of the presses: a slow frame can hold several. */
  private press(name: KeyName): void {
    if (this.result) return;
    if (name === "up" || name === "down") {
      this.repeat.start(name);
      this.moveBy(name === "up" ? -1 : 1);
    } else if (name === "space" || name === "z" || name === "enter") this.result = "chosen";
    else if (this.canCancel) this.result = "cancelled";
  }

  private moveBy(step: number): void {
    const count = this.labels.length;
    this.selected = (this.selected + step + count) % count;
    playSound("sound_menu_select");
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
    const size = openingSize(this.openFor);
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
