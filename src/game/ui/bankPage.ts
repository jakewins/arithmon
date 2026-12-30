import type { Scene } from "phaser";
import { playSound } from "../audio";
import { t } from "../i18n";
import { SCREEN_W } from "../screen";
import type { ArrowKey } from "./keys";
import { BLACK, HEADING_LETTER, MOVE_SOUND, PcScreen, SCREEN, SMALL_LETTER } from "./pcScreens";

const MIDDLE_Y = 73;
const LINE_H = 8;
const BUTTON_H = 13;
/** From a button's text to the frame around it. */
const GAP = { x: 5.6, y: 2.8 };

/** The bank app: lines about the money, and buttons below. From baseline/ui/phone-banking. */
export class BankPage<Button extends string> extends PcScreen {
  result?: Button | "back";
  private selected = 0;

  constructor(
    scene: Scene,
    private lines: string[],
    /** Keys of their texts. */
    private buttons: Button[],
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    this.result ??= key === "back" ? "back" : this.buttons[this.selected];
  }

  protected move(arrow: ArrowKey): void {
    const count = this.buttons.length;
    if (arrow === "left" || arrow === "right" || count < 2) return;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.selected}`, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    this.background(SCREEN, zoom);
    this.text(t("app_banking"), 1, 1, HEADING_LETTER, zoom);
    const middle = SCREEN_W / 2;
    let y = MIDDLE_Y - ((this.lines.length - 1) * LINE_H + this.buttons.length * BUTTON_H) / 2;
    for (const line of this.lines) {
      this.centered(line, middle, y, SMALL_LETTER, zoom);
      y += LINE_H;
    }
    y += BUTTON_H - LINE_H;
    for (const [i, button] of this.buttons.entries()) {
      const label = t(button).toUpperCase();
      this.centered(label, middle, y, SMALL_LETTER, zoom);
      if (i === this.selected) this.drawFrame(label.length * SMALL_LETTER, y, zoom);
      y += BUTTON_H;
    }
  }

  private drawFrame(width: number, y: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const area = {
      x: px((SCREEN_W - width) / 2 - GAP.x),
      y: px(y - GAP.y),
      w: px(width + 2 * GAP.x),
      h: px(SMALL_LETTER + 2 * GAP.y),
    };
    this.canvas.outline(BLACK, area, zoom);
  }
}
