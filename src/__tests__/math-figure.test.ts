import { describe, expect, it } from "vitest";
import type { ObjectFigure } from "../game/data/problems";
import { CENTER_X } from "../game/scenes/math/widget";
import { LINE_W, placeJump } from "../game/scenes/math/number-line";
import { MAX_FIGURE_H, OBJECT_H, OBJECT_W, placeObjects } from "../game/scenes/math/figure";
import { PANEL_W } from "../game/scenes/math/widget";

const SIZES = [1, 2, 3, 4, 5];
const FIGURES: [string, ObjectFigure, number][] = [
  ...Array.from({ length: 20 }, (_, i): [string, ObjectFigure, number] => [
    `${i + 1} in a line`,
    { type: "objects", shape: "star", count: i + 1 },
    i + 1,
  ]),
  ...SIZES.flatMap((rows) =>
    SIZES.map((columns): [string, ObjectFigure, number] => [
      `${rows} rows of ${columns}`,
      { type: "array", shape: "gem", rows, columns },
      rows * columns,
    ]),
  ),
];

describe("placeObjects", () => {
  it.each(FIGURES)("draws %s apart and inside the panel", (_, figure, count) => {
    const points = placeObjects(figure);
    expect(points.length).toBe(count);
    for (const [i, { x, y }] of points.entries()) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + OBJECT_W).toBeLessThan(PANEL_W);
      expect(y + OBJECT_H).toBeLessThanOrEqual(MAX_FIGURE_H);
      for (const other of points.slice(i + 1)) {
        const gap = Math.max(Math.abs(other.x - x) - OBJECT_W, Math.abs(other.y - y) - OBJECT_H);
        expect(gap).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe("placeJump", () => {
  const stepsOfFive = Array.from({ length: 21 }, (_, i) => i * 5);
  const jumps = stepsOfFive.flatMap((from) => stepsOfFive.map((to) => ({ from, to })));
  const scale = { range: [0, 100] as [number, number], step: 5, labelStep: 10 };
  const markOf = (n: number) => Math.floor(CENTER_X - LINE_W / 2 + (n / 100) * LINE_W);

  it.each(jumps.filter(({ from, to }) => from !== to))("$from to $to", ({ from, to }) => {
    const arc = placeJump(scale, { from, to }, false);
    const xs = arc.map(({ x }) => x);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual(
      [from, to].map(markOf).sort((a, b) => a - b),
    );
    // No holes, and clear of the marks and labels.
    const holes = arc.slice(1).filter((column, i) => {
      const last = arc[i];
      return column.y > last.y + last.height || last.y > column.y + column.height;
    });
    expect(holes).toEqual([]);
    expect(arc.filter(({ y, height }) => y < -17 || y + height > -4)).toEqual([]);

    const arrow = placeJump(scale, { from, to }, true).slice(arc.length);
    expect(arrow[arrow.length - 1]).toEqual({ x: markOf(to), y: -5, width: 1, height: 1 });
  });

  it("draws nothing for no jump", () => {
    expect(placeJump(scale, { from: 40, to: 40 }, true)).toEqual([]);
  });
});
