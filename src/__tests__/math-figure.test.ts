import { describe, expect, it } from "vitest";
import type { ProblemFigure } from "../game/data/problems";
import { MAX_FIGURE_H, OBJECT_H, OBJECT_W, placeObjects } from "../game/scenes/math/figure";
import { PANEL_W } from "../game/scenes/math/widget";

const SIZES = [1, 2, 3, 4, 5];
const FIGURES: [string, ProblemFigure, number][] = [
  ...Array.from({ length: 20 }, (_, i): [string, ProblemFigure, number] => [
    `${i + 1} in a line`,
    { type: "objects", shape: "star", count: i + 1 },
    i + 1,
  ]),
  ...SIZES.flatMap((rows) =>
    SIZES.map((columns): [string, ProblemFigure, number] => [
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
