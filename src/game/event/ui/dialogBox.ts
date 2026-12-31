import { SCREEN_W, SCREEN_H } from "../../screen";
import { LETTER, OPENING_TIME, openingStep, WindowCanvas, type Rect } from "./window";

// Sizes from upstream/tuxemon/ui/dialogue.py, for the 256x144 screen.
const BOX_W = SCREEN_W * 0.8;
const BOX_H = SCREEN_H * 0.25;
const BORDER = 6;
const LETTERS_PER_LINE = Math.floor((BOX_W - 2 * BORDER) / LETTER);
/** Upstream's setting is 0.05, but it updates the text twice in each frame. */
const SECONDS_PER_LETTER = 0.025;
/** The box starts at this share of its size. */
const OPENING_SIZE = 0.1;

type Align = "start" | "center" | "end";

/** Where the free space around the box goes, across and down. */
const PLACES: Record<string, [Align, Align]> = {
  topleft: ["start", "start"],
  top: ["center", "start"],
  topright: ["end", "start"],
  left: ["start", "center"],
  center: ["center", "center"],
  right: ["end", "center"],
  bottomleft: ["start", "end"],
  bottom: ["center", "end"],
  bottomright: ["end", "end"],
};
const ACROSS: Record<string, Align> = { left: "start", center: "center", right: "end" };
const DOWN: Record<string, Align> = { top: "start", center: "center", bottom: "end" };

interface DialogStyle {
  background: string;
  text: string;
  shadow: string;
  border: string;
  lineSpacing?: number;
}

function onWhite(text: string): DialogStyle {
  return { background: "#f8f8f8", text, shadow: "#c0c0c0", border: "borders" };
}

function flat(background: string, text: string, border: string): DialogStyle {
  return { background, text, shadow: background, border };
}

/** upstream/mods/tuxemon/db/dialogue/dialogue.yaml */
const STYLES: Record<string, DialogStyle> = {
  default: onWhite("#0a0a0a"),
  "default-green": onWhite("#003300"),
  "default-blue": onWhite("#000033"),
  "default-purple": onWhite("#330033"),
  "default-turquoise": onWhite("#003333"),
  "default-umber1": onWhite("#330000"),
  "default-umber2": onWhite("#333300"),
  "black-orange": flat("#000000", "#ffcc66", "borders-black"),
  "black-yellow": flat("#000000", "#ffff00", "borders-black"),
  "black-green": flat("#000000", "#00ff00", "borders-black"),
  "black-cyan": flat("#000000", "#00ffff", "borders-black"),
  "black-magenta": flat("#000000", "#ff00ff", "borders-black"),
  "blue-yellow": flat("#003366", "#ffff00", "borders-blue"),
  "orange-black": flat("#ff9900", "#000000", "borders-orange"),
  "gray-white": flat("#333333", "#f8f8f8", "borders-gray"),
  "thin-border": { ...onWhite("#0a0a0a"), border: "borders-thin", lineSpacing: 4 },
};

/** The last arguments of translated_dialog. An unknown or missing name means the default. */
export interface DialogLayout {
  place?: string;
  across?: string;
  down?: string;
  style?: string;
}

/** In translated_dialog each line is a page. */
export function toPages(text: string): string[] {
  return text.replace(/\n+$/, "").split("\n");
}

/** Break one page into lines, as upstream's break_text_into_lines. */
export function wrapLines(page: string, lettersPerLine = LETTERS_PER_LINE): string[] {
  const lines: string[] = [];
  for (const [i, paragraph] of page.split("\n").entries()) {
    const words = paragraph.split(" ").filter((word) => word.trim() !== "");
    if (words.length === 0) {
      if (i > 0) lines.push("");
      continue;
    }
    let line = words[0];
    for (const word of words.slice(1)) {
      if (line.length + 1 + word.length > lettersPerLine) {
        lines.push(line);
        line = word;
      } else {
        line += ` ${word}`;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Divide lines into pages. A blank line does not start a page that continues another. */
function splitLines(lines: string[], linesPerPage: number): string[][] {
  const pages = [lines.slice(0, linesPerPage)];
  let rest = lines.slice(linesPerPage);
  for (;;) {
    const next = rest.findIndex((line) => line !== "");
    if (next === -1) return pages;
    pages.push(rest.slice(next, next + linesPerPage));
    rest = rest.slice(next + linesPerPage);
  }
}

/** How far to move content of `size` into `room`. Content that is too big stays at the start. */
function offset(align: Align, room: number, size: number): number {
  const free = Math.max(0, room - size);
  return align === "start" ? 0 : align === "end" ? free : Math.floor(free / 2);
}

export class DialogBox {
  isDone = false;

  private canvas!: WindowCanvas;
  private pages: string[][];
  private style: DialogStyle;
  private pageIndex = 0;
  private openFor = 0;
  private pageFor = 0;

  /** Text that does not fit on its page goes on to another. Upstream cuts it off. */
  constructor(
    private scene: Phaser.Scene,
    pages: string[],
    private layout: DialogLayout = {},
  ) {
    this.style = STYLES[layout.style || "default"] ?? STYLES.default;
    const spacing = this.style.lineSpacing ?? 0;
    const linesPerPage = Math.floor((BOX_H - 2 * BORDER + spacing) / (LETTER + spacing));
    this.pages = pages
      .filter((page) => page !== "")
      .flatMap((page) => splitLines(wrapLines(page), linesPerPage));
  }

  start(): void {
    this.canvas = new WindowCanvas(this.scene);
  }

  update(dt: number, interactPressed: boolean): void {
    if (this.isDone) return;

    if (this.openFor < OPENING_TIME) {
      // Upstream loses letters if the player presses now. We wait until the box is open.
      this.openFor += openingStep(this.scene, dt);
    } else if (this.pageIndex >= this.pages.length) {
      this.isDone = true;
      return;
    } else if (!interactPressed) {
      this.pageFor += dt;
    } else if (this.lettersShown() < this.letterCount()) {
      this.pageFor = Infinity;
    } else {
      this.pageIndex++;
      this.pageFor = 0;
      if (this.pageIndex >= this.pages.length) {
        this.isDone = true;
        return;
      }
    }

    const state = `${Math.min(this.openFor, OPENING_TIME)} ${this.pageIndex} ${this.lettersShown()}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  /** Show the rest of the page at once. Does nothing while the box opens. */
  finishPage(): void {
    if (this.openFor >= OPENING_TIME) this.pageFor = Infinity;
  }

  destroy(): void {
    this.canvas.destroy();
  }

  private lines(): string[] {
    return this.pages[this.pageIndex] ?? [];
  }

  /** Spaces take no time. */
  private letterCount(): number {
    return this.lines().join("").replace(/ /g, "").length;
  }

  private lettersShown(): number {
    return Math.min(this.letterCount(), Math.floor(this.pageFor / SECONDS_PER_LETTER));
  }

  private draw(zoom: number): void {
    const outer = this.boxRect(zoom);
    const { x, y, w, h } = outer;
    const edge = BORDER * zoom;
    this.canvas.fill(this.style.background, {
      x: x + edge,
      y: y + edge,
      w: Math.max(0, w - 2 * edge),
      h: Math.max(0, h - 2 * edge),
    });
    const inner = this.canvas.border(this.style.border, outer, zoom);
    if (this.openFor >= OPENING_TIME) {
      this.canvas.clipped(inner, () => this.drawText(inner, zoom));
    }
  }

  private boxRect(zoom: number): Rect {
    const [across, down] = PLACES[this.layout.place || "bottom"] ?? PLACES.bottom;
    const w = Math.floor(BOX_W * zoom);
    const h = Math.floor(BOX_H * zoom);
    const x = offset(across, SCREEN_W * zoom, w);
    const y = offset(down, SCREEN_H * zoom, h);
    if (this.openFor >= OPENING_TIME) return { x, y, w, h };

    const progress = 1 - (1 - this.openFor / OPENING_TIME) ** 5;
    const size = OPENING_SIZE + (1 - OPENING_SIZE) * progress;
    const now = { w: Math.floor(w * size), h: Math.floor(h * size) };
    return { x: x + ((w - now.w) >> 1), y: y + ((h - now.h) >> 1), ...now };
  }

  private drawText(inner: Rect, zoom: number): void {
    const { style } = this;
    const lines = this.lines();
    const letter = LETTER * zoom;
    const lineHeight = letter + (style.lineSpacing ?? 0) * zoom;
    const shadow = Math.floor(zoom / 2);
    const across = ACROSS[this.layout.across ?? ""] ?? "start";
    const down = DOWN[this.layout.down ?? ""] ?? "start";
    const top = inner.y + offset(down, inner.h, lines.length * lineHeight);

    let left = this.lettersShown();
    for (const [row, line] of lines.entries()) {
      const start = inner.x + offset(across, inner.w, line.length * letter);
      const y = top + row * lineHeight;
      for (const [col, char] of [...line].entries()) {
        if (char === " ") continue;
        if (left-- <= 0) return;
        const x = start + col * letter;
        this.canvas.text(char, x + shadow, y + shadow, style.shadow, zoom);
        this.canvas.text(char, x, y, style.text, zoom);
      }
    }
  }
}
