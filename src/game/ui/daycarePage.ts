import type { Scene } from "phaser";
import { playSound } from "../audio";
import { MAX_LEVEL } from "../combat/formula";
import type { Rect } from "../event/ui/window";
import type { Monster } from "../model/Monster";
import { SCREEN_W } from "../screen";
import type { ArrowKey } from "./keys";
import { BLACK, HEADING_LETTER, MOVE_SOUND, PcScreen } from "./pcScreens";

// Our own page, with less on it and larger letters than upstream's list. See baseline/ui/daycare.

const INNER = { x: 26, y: 14, w: 204, h: 116 };
const MIDDLE = SCREEN_W / 2;
/** The middle of each of the two places. */
const PLACES = [MIDDLE - 50, MIDDLE + 50];
const TITLE_LETTER = 8;
const PICTURE = { size: 36, y: 27 };
const FRAME: Rect = { x: 0, y: 0, w: 64, h: 64 };
const NAME_Y = 64;
const LEVEL_Y = 72;
const BAR = { y: 81, w: 50, h: 4, color: "#3c78d8" };
const TRAINING_Y = 88;
const TRAINING_LINE_H = 8;
const BUTTONS_Y = 115;
const LINE_H = 9;
/** In place of the button to leave another one: the way to the newborn. */
const NEWBORN = { y: 105, gap: 6 };
const START_AGAIN_Y = 114;
const PAIR_BUTTON_Y = 123;
/** From the text to the arrow before it, which is 5 wide. */
const ARROW_X = 10;

/** In words for a first grader, who must know that all the money can go. For the numbers see model/daycare.ts. */
function trainingText(money: number): string[] {
  if (money <= 0) return ["They grow while you walk,", "but that costs money.", "You have $ 0."];
  return [
    "They grow while you walk.",
    "Each costs $ 1 every 2 steps,",
    `until your $ ${money} is gone.`,
  ];
}

/** Shorter, as the newborn needs room too. */
function pairText(money: number): string[] {
  if (money <= 0) return trainingText(money).slice(0, 2);
  return ["Each grows for $ 1 every 2 steps,", `until your $ ${money} is gone.`];
}

export class DaycarePage extends PcScreen {
  /** Index of the button that the player chose. */
  result?: number | "back";
  private selected = 0;

  constructor(
    scene: Scene,
    private monsters: Monster[],
    private money: number,
    private buttons: string[],
    /** Of 1, how far a pair is on its way to a newborn. */
    private pairShare?: number,
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    this.result ??= key === "back" ? "back" : this.selected;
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
    this.window(INNER, zoom);
    this.centered("Arithmon in Daycare", MIDDLE, 17, TITLE_LETTER, zoom);
    for (const [i, middle] of PLACES.entries()) this.drawPlace(this.monsters[i], middle, zoom);

    const isPair = this.pairShare !== undefined;
    const text = isPair ? pairText(this.money) : trainingText(this.money);
    for (const [i, line] of text.entries()) {
      this.centered(line, MIDDLE, TRAINING_Y + i * TRAINING_LINE_H, HEADING_LETTER, zoom);
    }
    if (isPair) this.drawNewborn(this.pairShare!, zoom);

    for (const [i, label] of this.buttons.entries()) {
      const y = isPair ? PAIR_BUTTON_Y : BUTTONS_Y + i * LINE_H;
      this.centered(label, MIDDLE, y, HEADING_LETTER, zoom);
      if (i !== this.selected) continue;
      const left = MIDDLE - (label.length * HEADING_LETTER) / 2 - ARROW_X;
      this.canvas.arrow(Math.round(left * zoom), Math.round((y - 1) * zoom), zoom);
    }
  }

  private drawPlace(monster: Monster | undefined, middle: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const { size, y } = PICTURE;
    const area = { x: px(middle - size / 2), y: px(y), w: px(size), h: px(size) };
    if (!monster) {
      this.canvas.outline("#a0a0a0", area, zoom);
      return this.centered("Empty", middle, y + size / 2 - 3, HEADING_LETTER, zoom);
    }
    this.canvas.picture(`${monster.slug}-battle`, FRAME, area);
    this.centered(monster.nameWithSign, middle, NAME_Y, HEADING_LETTER, zoom);
    this.centered(`Lv ${monster.level}`, middle, LEVEL_Y, HEADING_LETTER, zoom);
    if (monster.level >= MAX_LEVEL) return;
    // How far it is to the next level.
    this.drawBar(middle - BAR.w / 2, BAR.y, monster.xpProgress, zoom);
  }

  /** Upstream's words, and a bar in place of its number of steps. */
  private drawNewborn(share: number, zoom: number): void {
    if (share >= 1) {
      return this.centered("Newborn Ready!", MIDDLE, NEWBORN.y + 4, HEADING_LETTER, zoom);
    }
    const label = share < 0.5 ? "Newborn: Not Ready Yet" : "Newborn: Halfway There";
    const labelW = label.length * HEADING_LETTER;
    const left = MIDDLE - (labelW + NEWBORN.gap + BAR.w) / 2;
    this.centered(label, left + labelW / 2, NEWBORN.y, HEADING_LETTER, zoom);
    this.drawBar(left + labelW + NEWBORN.gap, NEWBORN.y + 1, share, zoom);
    this.centered("Take back, and it starts again.", MIDDLE, START_AGAIN_Y, HEADING_LETTER, zoom);
  }

  private drawBar(left: number, top: number, share: number, zoom: number): void {
    const px = (length: number) => Math.round(length * zoom);
    const bar = { x: px(left), y: px(top), w: px(BAR.w), h: px(BAR.h) };
    this.canvas.fill("#ffffff", bar);
    this.canvas.fill(BAR.color, { ...bar, w: Math.round(bar.w * share) });
    this.canvas.outline(BLACK, bar, zoom);
  }
}
