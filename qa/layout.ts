/**
 * Finds texts on the screen that cannot be read well, from the pixels of the whole page: the game and the
 * text boxes that lie on top of it. It knows where each letter should be, and looks if it is there.
 */
import type { Page } from "@playwright/test";
import type { GameObjects, Scene } from "phaser";

/** The game has 256x144 pixels. At this zoom one letter has enough of them to compare. */
const ZOOM = 4;
export const VIEWPORT = { width: 256 * ZOOM, height: 144 * ZOOM };

/** The light part of the name plates in a battle, as distances from the edges of the picture. */
const PLATES: Record<string, Record<"left" | "right" | "top" | "bottom", number>> = {
  "hud-opponent": { left: 3, right: 9, top: 3, bottom: 7 },
  "hud-player": { left: 10, right: 6, top: 9, bottom: 9 },
};

export interface Layout {
  /** Each text that can be seen, for a list of what the check read. */
  texts: string[];
  faults: string[];
}

/** Notes what the text boxes write, as a canvas does not tell it later. Call it before the page loads. */
export async function recordCanvasText(page: Page): Promise<void> {
  await page.addInitScript(() => {
    interface Written {
      text: string;
      x: number;
      y: number;
      font: string;
      color: string;
    }
    type Noted = HTMLCanvasElement & { written?: Written[] };
    const { fillText } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, width) {
      const canvas = this.canvas as Noted;
      if (canvas.isConnected) {
        canvas.written ??= [];
        canvas.written.push({ text, x, y, font: this.font, color: String(this.fillStyle) });
      }
      fillText.call(this, text, x, y, width);
    };
    // A new width clears the canvas.
    const size = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width")!;
    Object.defineProperty(HTMLCanvasElement.prototype, "width", {
      ...size,
      set(this: Noted, width: number) {
        this.written = [];
        size.set!.call(this, width);
      },
    });
  });
}

/**
 * Faults of all texts on the page now. The viewport must be `VIEWPORT`.
 * With `hasPopup`, boxes may cover the texts behind them.
 */
export async function checkLayout(page: Page, hasPopup = false): Promise<Layout> {
  const picture = (await page.screenshot()).toString("base64");
  return page.evaluate(
    async ({ picture, zoom, hasPopup, plates }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${picture}`;
      await image.decode();
      const { width, height } = image;
      const sheet = new OffscreenCanvas(width, height).getContext("2d")!;
      sheet.drawImage(image, 0, 0);
      const screen = sheet.getImageData(0, 0, width, height).data;

      interface Box {
        left: number;
        right: number;
        top: number;
        bottom: number;
      }
      interface Line extends Box {
        text: string;
        /** A line of the same text object cannot be a fault with this one. */
        owner: object;
        /** Letter pixels that are there, of all. */
        seen: number;
        all: number;
        /** Counts up from the back to the front. */
        order: number;
        /** Positions of the letters with their soft edges, to look between them. */
        ink: Set<number>;
      }

      type Placed = Box & { order: number };
      const isIn = (box: Box, x: number, y: number) =>
        x >= box.left && x < box.right && y >= box.top && y < box.bottom;
      const windows = Array.from(document.querySelectorAll("canvas"))
        .map((canvas) => ({
          canvas: canvas as HTMLCanvasElement & { written?: Written[] },
          rect: canvas.getBoundingClientRect(),
        }))
        .filter(({ canvas, rect }) => canvas.written?.length && rect.width > 0);
      const FRONT = 1e6;
      const covers: Placed[] = windows.map(({ rect }, i) => ({
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        order: FRONT + i,
      }));

      /** Compares one drawn text with the screen, in rows of letters. */
      const readLines = (
        pixels: Uint8ClampedArray,
        w: number,
        place: (x: number, y: number) => [number, number],
        rows: { text: string; from: number; to: number }[],
        owner: object,
        order: number,
      ): Line[] =>
        rows.flatMap(({ text, from, to }) => {
          const line: Line = {
            text,
            owner,
            order,
            left: Infinity,
            right: -Infinity,
            top: Infinity,
            bottom: -Infinity,
            seen: 0,
            all: 0,
            ink: new Set(),
          };
          for (let y = from; y < to; y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              if (!(pixels[i + 3] > 0)) continue;
              const [px, py] = place(x, y);
              const isInside = px >= 0 && py >= 0 && px < width && py < height;
              const at = py * width + px;
              // A box of the menu that opened above it may cover it.
              if (covers.some((c) => c.order > order && isIn(c, px, py))) continue;
              if (isInside) {
                // Letters that stand between two pixels have a soft edge beside them.
                for (const d of [-2, -1, 0, 1, 2]) line.ink.add(at + d).add(at + d * width);
              }
              // Text boxes draw a shadow beside each letter.
              if (order >= FRONT)
                for (let d = -zoom / 2; d <= zoom / 2; d++) line.ink.add(at + d * width + d);
              if (pixels[i + 3] < 250) continue;
              line.all++;
              line.left = Math.min(line.left, px);
              line.right = Math.max(line.right, px + 1);
              line.top = Math.min(line.top, py);
              line.bottom = Math.max(line.bottom, py + 1);
              if (!isInside) continue;
              // Smooth edges of large letters have other colors, so one of the pixels next to it will do.
              const isSame = [0, 2, -2, 2 * width, -2 * width].some((step) =>
                [0, 1, 2].every((c) => Math.abs(screen[(at + step) * 4 + c] - pixels[i + c]) < 48),
              );
              if (isSame) line.seen++;
            }
          }
          return line.all > 0 ? [line] : [];
        });

      type Written = { text: string; x: number; y: number; font: string; color: string };
      const game = window.A!.getActiveScene()!.game;
      const lines: Line[] = [];
      /** Reads one text each, when all boxes are known. */
      const reads: (() => Line[])[] = [];
      /** The place inside the frame, which has the size `frame`. */
      const boxes: (Placed & { frame: { x: number; y: number } })[] = [];
      const front = game.scene
        .getScenes(false)
        .filter(({ sys }) => sys.settings.visible && (sys.isActive() || sys.isPaused()))
        .pop();
      let order = 0;
      const collect = (scene: Scene, object: GameObjects.GameObject, isShown: boolean) => {
        const it = object as GameObjects.Text & { list?: GameObjects.GameObject[] };
        if (!isShown || !it.visible || it.alpha < 0.5) return;
        order++;
        if (it.list) {
          for (const child of it.list) collect(scene, child, true);
          return;
        }
        if (!it.getWorldTransformMatrix) return;
        const m = it.getWorldTransformMatrix();
        const camera = scene.cameras.main;
        const left = m.tx - camera.scrollX * it.scrollFactorX - it.width * it.originX * m.a;
        const top = m.ty - camera.scrollY * it.scrollFactorY - it.height * it.originY * m.d;
        // A picture of the whole screen: a new screen in the same scene.
        if (it.type === "Image" && it.width >= 256 && it.height >= 144 && scene === front) {
          covers.push({ order, left: 0, top: 0, right: width, bottom: height });
        }
        const plate = it.texture && plates[it.texture.key];
        if (plate && scene === front) {
          boxes.push({
            order,
            frame: { x: 0, y: 0 },
            left: (left + plate.left) * zoom,
            top: (top + plate.top) * zoom,
            right: (left + it.width - plate.right) * zoom,
            bottom: (top + it.height - plate.bottom) * zoom,
          });
        } else if (it.type === "Rectangle" || it.type === "NineSlice") {
          const isLine = Math.min(it.width, it.height) < 8;
          const isScreen = it.width > 250 && it.height > 140;
          const isFilled =
            it.type === "NineSlice" || (it as unknown as { fillAlpha: number }).fillAlpha;
          if (isLine || isScreen || !isFilled || scene !== front) return;
          // A text may touch the frame, but not stand on it.
          const { leftWidth = 0, topHeight = 0 } = object as GameObjects.NineSlice;
          boxes.push({
            order,
            frame: { x: leftWidth * zoom, y: topHeight * zoom },
            left: (left + leftWidth) * zoom,
            top: (top + topHeight) * zoom,
            right: (left + it.width * m.a - leftWidth) * zoom,
            bottom: (top + it.height * m.d - topHeight) * zoom,
          });
        }
        if (it.type !== "Text" || !it.text.trim()) return;
        const { canvas } = it;
        const textOrder = order;
        const pixels = it.context.getImageData(0, 0, canvas.width, canvas.height).data;
        const { backgroundColor, color } = it.style as { backgroundColor: string; color: string };
        if (backgroundColor) {
          // Only the letters count, not the button that they stand on.
          const rgb = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
          for (let i = 0; i < pixels.length; i += 4) {
            const isLetter = rgb.every((value, c) => Math.abs(pixels[i + c] - value) < 48);
            if (!isLetter) pixels[i + 3] = 0;
          }
        }
        const step = {
          x: (it.width * m.a * zoom) / canvas.width,
          y: (it.height * m.d * zoom) / canvas.height,
        };
        const place = (x: number, y: number): [number, number] => [
          Math.floor(left * zoom + (x + 0.5) * step.x),
          Math.floor(top * zoom + (y + 0.5) * step.y),
        ];
        const wrapped = it.getWrappedText();
        const perLine = canvas.height / wrapped.length;
        const rows = wrapped.map((text, i) => ({
          text: text.trim(),
          from: Math.round(i * perLine),
          to: Math.round((i + 1) * perLine),
        }));
        reads.push(() =>
          readLines(pixels, canvas.width, place, rows, it, textOrder).filter(
            // The screen in front may cover the one behind it.
            (line) => scene === front || line.seen > 0.9 * line.all,
          ),
        );
      };
      // From the back to the front, with scenes that wait below.
      for (const scene of game.scene.getScenes(false)) {
        const { sys } = scene;
        if (!sys.settings.visible || !(sys.isActive() || sys.isPaused())) continue;
        const list = [...scene.children.list] as GameObjects.Text[];
        // Phaser sorts by depth only when it draws.
        list.sort((a, b) => a.depth - b.depth);
        for (const object of list) collect(scene, object, true);
      }

      if (hasPopup)
        covers.push(
          ...boxes.map(({ frame, ...box }) => ({
            ...box,
            left: box.left - frame.x,
            right: box.right + frame.x,
            top: box.top - frame.y,
            bottom: box.bottom + frame.y,
          })),
        );
      for (const read of reads) lines.push(...read());
      for (const [i, { canvas, rect }] of windows.entries()) {
        const written = canvas.written!;
        // The shadow of a letter comes just before it, on either side.
        const letters = written.filter(({ text, x, y }, k) => {
          const next = written[k + 1];
          const away = next ? [x - next.x, y - next.y].map(Math.abs) : [];
          const isNear = away.every((d) => d > 0 && d < 1.5 * zoom);
          return !(next?.text === text && isNear);
        });
        const joined: Written[][] = [];
        for (const letter of letters) {
          const row = joined[joined.length - 1];
          const last = row?.[row.length - 1];
          const isNext =
            last &&
            last.y === letter.y &&
            last.color === letter.color &&
            letter.x > last.x &&
            letter.x - last.x < 16 * zoom;
          if (isNext) row.push(letter);
          else joined.push([letter]);
        }
        for (const row of joined) {
          const g = new OffscreenCanvas(canvas.width, canvas.height).getContext("2d")!;
          for (const { text, x, y, font, color } of row) {
            g.font = font;
            g.fillStyle = color;
            g.fillText(text, x, y);
          }
          const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
          const place = (x: number, y: number): [number, number] => [
            Math.floor(rect.left + ((x + 0.5) * rect.width) / canvas.width),
            Math.floor(rect.top + ((y + 0.5) * rect.height) / canvas.height),
          ];
          const gaps = row.map(({ x }, i) => (i > 0 && x - row[i - 1].x > 7 * zoom ? " " : ""));
          const text = row.map((letter, i) => gaps[i] + letter.text).join("");
          const rows = [{ text, from: 0, to: canvas.height }];
          lines.push(...readLines(data, canvas.width, place, rows, row, FRONT + i));
        }
      }

      const faults: string[] = [];
      const share = ({ seen, all }: Line) => seen / all;
      const isOutside = (line: Line) =>
        line.right <= 0 || line.bottom <= 0 || line.left >= width || line.top >= height;
      const shown = lines.filter((line) => share(line) > 0.12 || isOutside(line));
      const at = ({ left, top }: Box) => `at ${Math.round(left / zoom)},${Math.round(top / zoom)}`;
      for (const line of shown) {
        const { text, left, right, top, bottom } = line;
        if (left < 0 || top < 0 || right > width || bottom > height) {
          faults.push(`leaves the screen ${at(line)}: "${text}"`);
        } else if (share(line) < 0.9) {
          faults.push(`${Math.round(100 * (1 - share(line)))}% is hidden ${at(line)}: "${text}"`);
        }
        if (/undefined|\bNaN\b|\bnull\b|\$\{|[a-z]_[a-z]/i.test(text))
          faults.push(`not a text: "${text}"`);
      }
      for (const [i, a] of shown.entries()) {
        for (const b of shown.slice(i + 1)) {
          if (a.owner === b.owner || a.text === b.text) continue;
          const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          // Lines that stand close may touch with a "g" above a "W".
          if (wide >= 2 * zoom && high >= 2 * zoom) {
            faults.push(`"${a.text}" and "${b.text}" overlap ${at(b)}`);
          }
        }
      }
      for (const line of shown) {
        const [x, y] = [(line.left + line.right) / 2, (line.top + line.bottom) / 2];
        const behind = boxes.filter(
          (box) =>
            line.order < FRONT &&
            box.order < line.order &&
            x > box.left &&
            x < box.right &&
            y > box.top &&
            y < box.bottom,
        );
        const box = behind[behind.length - 1];
        const isWider =
          box && (line.left < box.left - zoom / 2 || line.right > box.right + zoom / 2);
        const isHigher = box && (line.top < box.top - zoom || line.bottom > box.bottom + zoom / 2);
        if (isWider || isHigher)
          faults.push(`goes over the edge of its box ${at(line)}: "${line.text}"`);
        else faults.push(...crossingLines(line));
      }

      /** A straight line of another color between the letters: the edge of something behind the text. */
      function crossingLines(line: Line): string[] {
        const { left, right, top, bottom, ink, text } = line;
        if (left < 0 || top < 0 || right > width || bottom > height) return [];
        const colorAt = (x: number, y: number) => {
          const i = (y * width + x) * 4;
          return (screen[i] << 16) | (screen[i + 1] << 8) | screen[i + 2];
        };
        const counts = new Map<number, number>();
        for (let y = top; y < bottom; y++) {
          for (let x = left; x < right; x++) {
            if (ink.has(y * width + x)) continue;
            counts.set(colorAt(x, y), (counts.get(colorAt(x, y)) ?? 0) + 1);
          }
        }
        const [paper, most] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
        // On a picture there are lines everywhere.
        const all = [...counts.values()].reduce((sum, n) => sum + n, 0);
        if (most < 0.55 * all) return [];
        const isLine = (length: number, at: (i: number) => [number, number]) => {
          const colors = new Map<number, number>();
          for (let i = 0; i < length; i++) {
            const [x, y] = at(i);
            if (!ink.has(y * width + x))
              colors.set(colorAt(x, y), (colors.get(colorAt(x, y)) ?? 0) + 1);
          }
          const [color, count] = [...colors].sort((a, b) => b[1] - a[1])[0] ?? [paper, 0];
          // Unlike the soft edge of a letter, a line goes on outside the text.
          const goesOn = [-2 * zoom, length + 2 * zoom].some((i) => colorAt(...at(i)) === color);
          return color !== paper && count > 0.6 * length && goesOn;
        };
        let isCrossed = false;
        // Tall signs like the one for female may touch the edge.
        const margin = Math.round((bottom - top) / 4);
        for (let y = top + margin; y < bottom - margin; y++) {
          isCrossed ||= isLine(right - left, (i) => [left + i, y]);
        }
        for (let x = left + 1; x < right - 1 && bottom - top > 3 * zoom; x++) {
          isCrossed ||= isLine(bottom - top, (i) => [x, top + i]);
        }
        return isCrossed ? [`an edge goes through ${at(line)}: "${text}"`] : [];
      }
      return { texts: shown.map(({ text }) => text), faults: [...new Set(faults)] };
    },
    { picture, zoom: ZOOM, hasPopup, plates: PLATES },
  );
}
