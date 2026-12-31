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

/**
 * Seconds since the last frame, to open a window. Phaser's `dt` is too small when frames get slow:
 * a window took 2 seconds to open, and took no key in that time. 0 for a key press between frames.
 */
export function openingStep(scene: Phaser.Scene, dt: number): number {
  return dt === 0 ? 0 : Math.max(dt, scene.game.loop.rawDelta / 1000);
}

/** How large a window is while it opens, from 0.01 to 1. As upstream's PopInClamped. */
export function openingSize(openFor: number): number {
  const progress = 1 - (1 - Math.min(1, openFor / OPENING_TIME)) ** 5;
  return Math.max(0.01, Math.sin((progress * Math.PI) / 2));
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

    const layer = () => this.layer();
    // An event of the game, not of the scene. The element goes with its scene.
    // eslint-disable-next-line no-restricted-syntax
    scene.game.events.on("prerender", layer);
    this.element.once("destroy", () => scene.game.events.off("prerender", layer));
  }

  /** Clear and draw again, but only if `state` or the zoom changed. All drawing is in screen pixels. */
  paint(state: string, draw: (zoom: number) => void): void {
    // Phones have more than one screen pixel for each CSS pixel.
    const zoom = Math.max(1, Math.round(this.scene.scale.zoom * devicePixelRatio));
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

  /** Draw a thin line along the inside of `area`. */
  outline(color: string, { x, y, w, h }: Rect, zoom: number): void {
    const line = Math.max(1, Math.round(zoom / 5));
    this.fill(color, { x, y, w, h: line });
    this.fill(color, { x, y: y + h - line, w, h: line });
    this.fill(color, { x, y, w: line, h });
    this.fill(color, { x: x + w - line, y, w: line, h });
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

  /** Draw one frame of a loaded picture. `frame` is in pixels of the picture. */
  picture(key: string, frame: Rect, { x, y, w, h }: Rect): void {
    this.g.drawImage(this.image(key), frame.x, frame.y, frame.w, frame.h, x, y, w, h);
  }

  /** Draw text with its top left corner at x, y. */
  text(text: string, x: number, y: number, color: string, zoom: number, size = LETTER): void {
    this.g.font = `${size * zoom}px ${UI_FONT_FAMILY}`;
    this.g.fillStyle = color;
    this.g.fillText(text, x, y + this.g.measureText(text).fontBoundingBoxAscent);
  }

  destroy(): void {
    this.element.destroy();
  }

  /**
   * The browser puts this canvas above all that Phaser draws. So hide it below the scenes that
   * are above ours, such as a battle, and darken it when our camera fades to black.
   */
  private layer(): void {
    const scenes = this.scene.game.scene.getScenes(false);
    const above = scenes.slice(scenes.indexOf(this.scene) + 1);
    const covered = above.some(({ sys }) => sys.isVisible() && (sys.isActive() || sys.isPaused()));
    this.element.setVisible(!covered);

    const fade = this.scene.cameras.main.fadeEffect;
    const fading = fade.isRunning || fade.isComplete;
    const brightness = fade.direction ? 1 - fade.progress : fade.progress;
    this.canvas.style.filter = fading && brightness < 1 ? `brightness(${brightness})` : "";
  }

  private image(key: string): HTMLImageElement {
    return this.scene.textures.get(key).getSourceImage() as HTMLImageElement;
  }
}
