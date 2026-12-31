import { vi } from "vitest";
import type { Rect } from "../game/event/ui/window";

/** One call of fillText on the stub canvas. */
export interface DrawnText {
  text: string;
  x: number;
  y: number;
  color: string;
  /** Text outside this area is cut off. */
  clip: Rect;
}

vi.stubGlobal("devicePixelRatio", 1);

/** The parts of a Phaser scene that WindowCanvas uses. `drawn` holds the text of the last paint. */
export function windowStub(zoom = 5) {
  const drawn: DrawnText[] = [];
  let area: Rect;
  const g = {
    fillStyle: "",
    save() {},
    restore() {},
    beginPath() {},
    rect(x: number, y: number, w: number, h: number) {
      area = { x, y, w, h };
    },
    clip() {},
    fillRect() {},
    drawImage() {},
    measureText: () => ({ fontBoundingBoxAscent: 0 }),
    fillText(text: string, x: number, y: number) {
      drawn.push({ text, x, y, color: g.fillStyle, clip: area });
    },
  };
  const node = {
    getContext: () => g,
    height: 0,
    // Setting the width of a canvas clears it.
    set width(_value: number) {
      drawn.length = 0;
    },
  };
  const element = {
    node,
    setOrigin: () => element,
    setScrollFactor: () => element,
    setDepth: () => element,
    once: () => element,
    destroy: () => {
      drawn.length = 0;
    },
  };
  return {
    drawn,
    dom: () => element,
    game: { events: { on() {}, off() {}, once() {} }, loop: { rawDelta: 0 } },
    scale: { zoom },
    textures: { get: () => ({ getSourceImage: () => ({ width: 18, height: 18 }) }) },
  };
}
