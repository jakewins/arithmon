import { debugBridge } from "../../debug";
import { t } from "../../i18n";
import { MONSTERS } from "../../data/monsters";
import { SCREEN_H, SCREEN_W } from "../../screen";
import {
  ARROW_KEYS,
  ignoreKeysUntilDrawn,
  KeyHold,
  loseArrow,
  onMenuKey,
  type MenuKey,
} from "../../ui/keys";
import type { Direction } from "../types";
import { OPENING_TIME, openingSize, openingStep, WindowCanvas, type Rect } from "./window";

// Sizes from baseline/ui/choose-monster, for the 256x144 screen.
const LETTER = 4;
const BORDER = 6;
const PAD = { x: 4, y: 2 };
/** From the text's area to the rectangle that shows what is chosen. */
const CHOSEN = { x: 1.6, y: 0.8 };
const PICTURE = 25.6;
const PICTURE_X = 3;
const PICTURE_Y = 2.2;
const PICTURE_COLUMN_W = 39.6;
const PICTURE_ROW_H = 29.6;
const TEXT_ROW_H = LETTER + 2 * PAD.y;
const WINDOW_H = PICTURE_ROW_H + 2 * TEXT_ROW_H + 4;
/** A frame of the battle pictures. The first one is the front. */
const FRONT: Rect = { x: 0, y: 0, w: 64, h: 64 };
/** A held arrow key moves on each frame after this many seconds. */
const REPEAT_DELAY = 0.5;

/** The window of `choice_monster`: a column for each monster, with its name and Pick. */
export class MonsterChoice {
  /** The slug that the player picked. */
  result?: string;

  private canvas: WindowCanvas;
  private names: string[];
  private pick = t("monster_menu_pick");
  private column = 0;
  private row: "name" | "pick" = "name";
  private openFor = 0;
  private arrows: Record<Direction, Phaser.Input.Keyboard.Key>;
  private arrowHold = new KeyHold();
  private heldArrow: Direction = "up";
  private stopListening?: () => void;

  constructor(
    private scene: Phaser.Scene,
    private slugs: string[],
  ) {
    this.names = slugs.map((slug) => MONSTERS[slug]?.name ?? t(slug));
    this.canvas = new WindowCanvas(scene);
    const keyboard = scene.input.keyboard!;
    this.arrows = {
      up: keyboard.addKey(ARROW_KEYS.up),
      down: keyboard.addKey(ARROW_KEYS.down),
      left: keyboard.addKey(ARROW_KEYS.left),
      right: keyboard.addKey(ARROW_KEYS.right),
    };
    this.listen();
  }

  update(dt: number): void {
    if (this.openFor < OPENING_TIME) {
      this.openFor += openingStep(this.scene, dt);
      if (this.openFor >= OPENING_TIME) ignoreKeysUntilDrawn(this.scene);
    }
    if (this.arrowHold.update(dt) >= REPEAT_DELAY) this.move(this.heldArrow);
    const state = `${Math.min(this.openFor, OPENING_TIME)} ${this.column} ${this.row}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  destroy(): void {
    this.stopListening?.();
    this.canvas.destroy();
  }

  private listen(): void {
    this.stopListening = onMenuKey(this.scene, (key) => this.press(key));
  }

  private press(key: MenuKey): void {
    if (this.result !== undefined) return;
    if (this.openFor < OPENING_TIME) {
      if (key !== "confirm" && key !== "back") loseArrow();
      return;
    }
    switch (key) {
      case "back":
        return;
      case "confirm":
        if (this.row === "pick") this.result = this.slugs[this.column];
        else this.openPage(this.slugs[this.column]);
        return;
      default:
        this.heldArrow = key;
        this.arrowHold.start(this.arrows[key]);
        this.move(key);
    }
  }

  private move(direction: Direction): void {
    const count = this.slugs.length;
    let step = direction === "left" ? -1 : direction === "right" ? 1 : 0;
    if (direction === "up" || direction === "down") {
      // Down goes from Pick to the next name, and up from a name to the Pick before it.
      if (direction === "down" && this.row === "pick") step = 1;
      if (direction === "up" && this.row === "name") step = -1;
      this.row = this.row === "name" ? "pick" : "name";
    }
    this.column = (this.column + step + count) % count;
    debugBridge.emit("monster_choice_moved", { slug: this.slugs[this.column], row: this.row });
  }

  private openPage(slug: string): void {
    this.stopListening?.();
    this.stopListening = undefined;
    this.arrowHold.stop();
    this.scene.scene.launch("MonsterInfoScene", { slug });
    this.scene.scene.get("MonsterInfoScene").events.once("shutdown", () => this.listen());
  }

  private draw(zoom: number): void {
    const px = (size: number) => Math.round(size * zoom);
    const widths = this.names.map((name) =>
      Math.max(PICTURE_COLUMN_W, name.length * LETTER + 2 * (PAD.x + CHOSEN.x)),
    );
    const fullW = widths.reduce((sum, width) => sum + width, 0);
    const size = openingSize(this.openFor);
    const w = Math.floor(px(fullW) * size);
    const h = Math.floor(px(WINDOW_H) * size);
    const inner = { x: (SCREEN_W * zoom - w) >> 1, y: (SCREEN_H * zoom - h) >> 1, w, h };
    const edge = BORDER * zoom;
    const outer = { x: inner.x - edge, y: inner.y - edge, w: w + 2 * edge, h: h + 2 * edge };

    this.canvas.fill("#ffffff", inner);
    this.canvas.border("borders", outer, zoom);
    this.canvas.clipped(inner, () => {
      let left = inner.x / zoom;
      const top = inner.y / zoom;
      for (const [i, name] of this.names.entries()) {
        const middle = left + widths[i] / 2;
        const picture = { x: px(middle + PICTURE_X - PICTURE / 2), y: px(top + PICTURE_Y) };
        this.canvas.picture(`${this.slugs[i]}-battle`, FRONT, {
          ...picture,
          w: px(PICTURE),
          h: px(PICTURE),
        });
        const isColumn = i === this.column;
        const nameY = top + PICTURE_ROW_H;
        this.drawText(name, middle, nameY, isColumn && this.row === "name", zoom);
        this.drawText(this.pick, middle, nameY + TEXT_ROW_H, isColumn && this.row === "pick", zoom);
        left += widths[i];
      }
    });
  }

  /** `middle` and `top` are of the area with the text, with its free space. */
  private drawText(text: string, middle: number, top: number, isChosen: boolean, zoom: number) {
    const width = text.length * LETTER;
    const x = Math.round((middle - width / 2) * zoom);
    // As in the choice menu, upstream's rows start one screen pixel lower.
    const y = Math.round((top + PAD.y) * zoom) + 1;
    const shadow = Math.floor(zoom / 2);
    this.canvas.clipped({ x, y, w: width * zoom, h: LETTER * zoom }, () => {
      this.canvas.text(text, x - shadow, y - shadow, "#c0c0c0", zoom, LETTER);
      this.canvas.text(text, x, y, "#000000", zoom, LETTER);
    });
    if (!isChosen) return;
    const spare = { x: PAD.x + CHOSEN.x, y: PAD.y + CHOSEN.y };
    const area = {
      x: x - Math.round(spare.x * zoom),
      y: y - Math.round(spare.y * zoom),
      w: Math.round((width + 2 * spare.x) * zoom),
      h: Math.round((LETTER + 2 * spare.y) * zoom),
    };
    this.canvas.outline("#000000", area, zoom);
  }
}
