/** One call of fillText on the stub canvas. */
export interface DrawnText {
  text: string;
  x: number;
  y: number;
  color: string;
}

/** The parts of a Phaser scene that WindowCanvas uses. `drawn` holds the text of the last paint. */
export function windowStub(zoom = 5) {
  const drawn: DrawnText[] = [];
  const g = {
    fillStyle: "",
    save() {},
    restore() {},
    beginPath() {},
    rect() {},
    clip() {},
    fillRect() {},
    drawImage() {},
    measureText: () => ({ fontBoundingBoxAscent: 0 }),
    fillText(text: string, x: number, y: number) {
      drawn.push({ text, x, y, color: g.fillStyle });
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
    destroy: () => {
      drawn.length = 0;
    },
  };
  return {
    drawn,
    dom: () => element,
    scale: { zoom },
    textures: { get: () => ({ getSourceImage: () => ({ width: 18, height: 18 }) }) },
  };
}
