import type { Scene } from "phaser";
import type { ObjectFigure, ObjectShape, ProblemFigure } from "../../data/problems";
import { ABOVE_LINE, BELOW_LINE, drawJump, drawLine } from "./number-line";
import { CENTER_X, WIDGET_LEFT } from "./widget";

export const OBJECT_W = 7;
export const OBJECT_H = 6;
export const MAX_FIGURE_H = 38;

/** An answer box and SUBMIT still fit above the feedback line if they start here. */
const LOWEST_WIDGET_TOP = 89;
/** Clear space above and below the picture. */
const MIN_GAP = 3;
const MAX_GAP = 8;

const LINE_LENGTH = 10;
/** From one object to the next. */
const LINE_STEP = 12;
/** Extra room after 5 in a line, so that a child sees fives and tens. */
const FIVE_GAP = 6;
const COLUMN_STEP = 9;
/** Of 5 columns. */
const MAX_ARRAY_W = 4 * COLUMN_STEP + OBJECT_W;
/** Never less than about `COLUMN_STEP`, or the rows would look like columns. */
const ROW_STEP = 11;

const SHAPES: Record<ObjectShape, { color: string; pixels: string[] }> = {
  star: {
    color: "#ffdd44",
    pixels: ["   #   ", "  ###  ", "#######", " ##### ", " ## ## ", "##   ##"],
  },
  gem: {
    color: "#55ddee",
    pixels: ["   #   ", "  ###  ", " ##### ", " ##### ", "  ###  ", "   #   "],
  },
  ball: {
    color: "#ff8866",
    pixels: ["  ###  ", " ##### ", "#######", "#######", " ##### ", "  ###  "],
  },
};

export interface Point {
  x: number;
  y: number;
}

/** The top left corner of each object. The figure starts at 0, 0. */
export function placeObjects(figure: ObjectFigure): Point[] {
  if (figure.type === "objects") {
    return Array.from({ length: figure.count }, (_, i) => {
      const column = i % LINE_LENGTH;
      return {
        x: column * LINE_STEP + (column >= LINE_LENGTH / 2 ? FIVE_GAP : 0),
        y: Math.floor(i / LINE_LENGTH) * LINE_STEP,
      };
    });
  }
  const { rows, columns } = figure;
  const room = Math.floor((MAX_FIGURE_H - OBJECT_H) / Math.max(rows - 1, 1));
  const rowStep = Math.min(ROW_STEP, room);
  return Array.from({ length: rows * columns }, (_, i) => ({
    x: (i % columns) * COLUMN_STEP,
    y: Math.floor(i / columns) * rowStep,
  }));
}

export interface ProblemLayout {
  /** Of the question or the picture, whichever is lower. */
  bottom: number;
  widgetTop: number;
  widgetLeft: number;
}

/**
 * Draws the picture under the question, with even space above and below. With `isBeside` the
 * widget goes to the right of it: the picture must be an array.
 */
export function drawFigure(
  scene: Scene,
  figure: ProblemFigure,
  questionBottom: number,
  isBeside: boolean,
): ProblemLayout {
  if (figure.type === "number-line") {
    const lineY = questionBottom + MAX_GAP + ABOVE_LINE;
    drawLine(scene, figure, lineY);
    drawJump(scene.add.graphics(), figure, lineY, figure.jump, true);
    const bottom = lineY + BELOW_LINE;
    return { bottom, widgetTop: bottom + MAX_GAP, widgetLeft: WIDGET_LEFT };
  }
  const points = placeObjects(figure);
  const width = Math.max(...points.map(({ x }) => x)) + OBJECT_W;
  const height = Math.max(...points.map(({ y }) => y)) + OBJECT_H;
  const room = Math.floor((LOWEST_WIDGET_TOP - questionBottom - height) / 2);
  const gap = isBeside ? MAX_GAP : Math.min(Math.max(room, MIN_GAP), MAX_GAP);
  const top = questionBottom + gap;
  const centerX = isBeside ? WIDGET_LEFT + MAX_ARRAY_W / 2 : CENTER_X;
  const left = Math.round(centerX - width / 2);
  const texture = shapeTexture(scene, figure.shape);
  for (const { x, y } of points) scene.add.image(left + x, top + y, texture).setOrigin(0);
  const bottom = top + height;
  return isBeside
    ? { bottom, widgetTop: top, widgetLeft: WIDGET_LEFT + MAX_ARRAY_W + MAX_GAP }
    : { bottom, widgetTop: bottom + gap, widgetLeft: WIDGET_LEFT };
}

function shapeTexture(scene: Scene, shape: ObjectShape): string {
  const key = `math_${shape}`;
  if (scene.textures.exists(key)) return key;
  const { color, pixels } = SHAPES[shape];
  const texture = scene.textures.createCanvas(key, OBJECT_W, OBJECT_H)!;
  texture.context.fillStyle = color;
  pixels.forEach((row, y) =>
    [...row].forEach((pixel, x) => pixel === "#" && texture.context.fillRect(x, y, 1, 1)),
  );
  texture.refresh();
  return key;
}
