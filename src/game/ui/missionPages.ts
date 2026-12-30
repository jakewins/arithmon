import type { Scene } from "phaser";
import { playSound } from "../audio";
import { t } from "../i18n";
import type { ArrowKey } from "./keys";
import { BLACK, MOVE_SOUND, PcScreen, SMALL_LETTER } from "./pcScreens";

// The two windows of MISSIONS, over the pause menu. Sizes are from baseline/ui/missions.

const INNER = { x: 26, y: 14, w: 204, h: 116 };
const MIDDLE = { x: 130, y: 70 };
const LINE_H = 8;
/** From the text to the arrow before it, which is 5 wide. */
const ARROW = { x: 10, y: 1 };

abstract class MissionPage extends PcScreen {
  /** A line in the middle that the arrow points at. */
  protected choice(text: string, y: number, isSelected: boolean, zoom: number): void {
    this.centered(text, MIDDLE.x, y, SMALL_LETTER, zoom);
    if (!isSelected) return;
    const x = MIDDLE.x - (text.length * SMALL_LETTER) / 2 - ARROW.x;
    this.canvas.arrow(Math.round(x * zoom), Math.round((y - ARROW.y) * zoom), zoom);
  }
}

/** One line for each mission. */
export class MissionList extends MissionPage {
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
    const count = this.lines.length;
    if (arrow === "left" || arrow === "right" || count < 2) return;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.selected}`, (zoom) => {
      this.window(INNER, zoom);
      const top = MIDDLE.y - ((this.lines.length - 1) * LINE_H) / 2;
      for (const [i, line] of this.lines.entries()) {
        this.choice(line, top + i * LINE_H, i === this.selected, zoom);
      }
    });
  }
}

const TEXT = { x: 35.4, y: 54 };
const BAR = { x: 72.6, w: 30, h: 4 };
const BAR_COLOR = "#37ae52";

/** What one mission asks for, how far the player is, and a button that deletes it. */
export class MissionDetails extends MissionPage {
  result?: "delete" | "back";

  constructor(
    scene: Scene,
    private name: string,
    private description: string,
    private percent: number,
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    this.result ??= key === "back" ? "back" : "delete";
  }

  /** The button is alone, and the campaign has only one mission. */
  protected move(): void {}

  protected paint(): void {
    this.canvas.paint("", (zoom) => {
      this.window(INNER, zoom);
      const y = (line: number) => TEXT.y + line * LINE_H;
      const next = `${t("mission_next")}: -`;
      for (const [i, line] of [
        this.name,
        this.description,
        next,
        t("mission_progress"),
      ].entries()) {
        this.text(line, TEXT.x, y(i), SMALL_LETTER, zoom);
      }
      this.bar(y(3), zoom);
      this.choice(t("mission_delete"), y(4), true, zoom);
    });
  }

  private bar(y: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const area = { x: px(BAR.x), y: px(y), w: px(BAR.w), h: px(BAR.h) };
    this.canvas.fill("#ffffff", area);
    this.canvas.fill(BAR_COLOR, { ...area, w: px((BAR.w * this.percent) / 100) });
    this.canvas.outline(BLACK, area, zoom);
    const label = `${this.percent.toFixed(1)} %`;
    this.centered(label, BAR.x + BAR.w / 2, y, SMALL_LETTER, zoom);
  }
}
