import { SCREEN_W, SCREEN_H } from "../../screen";
import { UI_FONT_FAMILY } from "../../ui/textStyle";

/** Letters are 5 pixels wide and high on the 256x144 screen, as upstream's FONT_SIZE. */
export const LETTER = 5;
/** Seconds that a window takes to grow to its size. */
export const OPENING_TIME = 0.2;

const BORDERS = [
  "borders",
  "borders-black",
  "borders-blue",
  "borders-orange",
  "borders-gray",
  "borders-thin",
];
const ARROW = "menu-arrow";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Load the art of dialogs and choice menus. Call this in the preload of the first scenes. */
export function preloadWindowArt(scene: Phaser.Scene): void {
  for (const border of BORDERS) scene.load.image(border, `assets/ui/borders/${border}.png`);
  scene.load.image(ARROW, "assets/ui/arrow.png");
}

/**
 * A canvas on top of the game with one pixel for each screen pixel.
 * The game canvas has 256x144 pixels, too few to read upstream's 5 pixel letters.
 */
export class WindowCanvas {
  private element: Phaser.GameObjects.DOMElement;
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private painted = "";

  constructor(private scene: Phaser.Scene) {
    const css = `width:${SCREEN_W}px;height:${SCREEN_H}px`;
    this.element = scene.add.dom(0, 0, "canvas", css);
    this.element.setOrigin(0).setScrollFactor(0).setDepth(100);
    this.canvas = this.element.node as HTMLCanvasElement;
    this.g = this.canvas.getContext("2d")!;
  }

  /** Clear and draw again, but only if `state` or the zoom changed. All drawing is in screen pixels. */
  paint(state: string, draw: (zoom: number) => void): void {
    const zoom = this.scene.scale.zoom;
    const next = `${zoom} ${state}`;
    if (next === this.painted) return;
    this.painted = next;
    this.canvas.width = SCREEN_W * zoom; // This also clears it.
    this.canvas.height = SCREEN_H * zoom;
    this.g.imageSmoothingEnabled = false;
    draw(zoom);
  }

  fill(color: string, { x, y, w, h }: Rect): void {
    this.g.fillStyle = color;
    this.g.fillRect(x, y, w, h);
  }

  /** Draw what `draw` draws, but only inside `area`. */
  clipped({ x, y, w, h }: Rect, draw: () => void): void {
    this.g.save();
    this.g.beginPath();
    this.g.rect(x, y, w, h);
    this.g.clip();
    draw();
    this.g.restore();
  }

  /** Draw a border image of 3x3 tiles along the inside of `outer`. Returns the area it leaves free. */
  border(image: string, outer: Rect, zoom: number): Rect {
    const source = this.image(image);
    const tile = source.width / 3;
    const edge = tile * zoom;
    const { x, y, w, h } = outer;
    const columns = [x, x + edge, x + w - edge];
    const rows = [y, y + edge, y + h - edge];
    const widths = [edge, Math.max(0, w - 2 * edge), edge];
    const heights = [edge, Math.max(0, h - 2 * edge), edge];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (row === 1 && col === 1) continue;
        const [left, top, width, height] = [columns[col], rows[row], widths[col], heights[row]];
        if (width === 0 || height === 0) continue;
        this.g.drawImage(source, col * tile, row * tile, tile, tile, left, top, width, height);
      }
    }
    return { x: columns[1], y: rows[1], w: widths[1], h: heights[1] };
  }

  arrow(x: number, y: number, zoom: number): void {
    const source = this.image(ARROW);
    this.g.drawImage(source, x, y, source.width * zoom, source.height * zoom);
  }

  /** Draw text with its top left corner at x, y. */
  text(text: string, x: number, y: number, color: string, zoom: number): void {
    this.g.font = `${LETTER * zoom}px ${UI_FONT_FAMILY}`;
    this.g.fillStyle = color;
    this.g.fillText(text, x, y + this.g.measureText(text).fontBoundingBoxAscent);
  }

  destroy(): void {
    this.element.destroy();
  }

  private image(key: string): HTMLImageElement {
    return this.scene.textures.get(key).getSourceImage() as HTMLImageElement;
  }
}
