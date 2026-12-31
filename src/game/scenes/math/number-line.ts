import type { Scene } from "phaser";
import type { LineScale, NumberLineWidget } from "../../data/problems";
import { addText, BODY_LIGHT, withColor } from "../../ui/textStyle";
import {
  C_HINT,
  C_INPUT,
  CENTER_X,
  isConfirm,
  type MathWidget,
  PANEL_W,
  type WidgetHost,
} from "./widget";

export const LINE_W = PANEL_W - 24;
const LINE_X = CENTER_X - LINE_W / 2;
/** Room between a text and the edge of the panel, and between two labels. */
const TEXT_GAP = 4;

const C_LINE = 0x6688aa;
const C_JUMP = 0x55ddee;
/** The ends of a jump are this far above the line, clear of the marks and the marker. */
const JUMP_BASE = 7;
const JUMP_RISE = 10;
/** Room that the jump and the labels take. */
export const ABOVE_LINE = JUMP_BASE + JUMP_RISE;
export const BELOW_LINE = 16;
/** Room above the line for the number on the marker. */
const VALUE_ROOM = 18;
const VALUE_GAP = 10;

function toX({ range: [min, max] }: LineScale, n: number): number {
  return LINE_X + ((n - min) / (max - min)) * LINE_W;
}

/** The line with its marks and labels. */
export function drawLine(scene: Scene, scale: LineScale, lineY: number): void {
  const { range, step, labelStep } = scale;
  const [min, max] = range;
  scene.add.rectangle(CENTER_X, lineY, LINE_W, 2, C_LINE);
  const labels: Phaser.GameObjects.Text[] = [];
  for (let stop = min; stop <= max; stop += step) {
    const x = toX(scale, stop);
    const isLabel = (stop - min) % labelStep === 0;
    scene.add.rectangle(x, lineY, 1, isLabel ? 8 : 4, C_LINE);
    if (isLabel) {
      const label = addText(scene, x, lineY + 8, String(stop), withColor(BODY_LIGHT, C_HINT));
      labels.push(centerInPanel(label.setOrigin(0.5, 0), x));
    }
  }
  hideTouchingLabels(labels);
}

interface Jump {
  from: number;
  to: number;
}

/**
 * An arc of whole pixels, with y from the middle of the line. With `hasArrow` its end points
 * down at the landing place.
 */
export function placeJump(
  scale: LineScale,
  { from, to }: Jump,
  hasArrow: boolean,
): { x: number; y: number; width: number; height: number }[] {
  if (from === to) return [];
  const [start, end] = [from, to].map((n) => Math.floor(toX(scale, n)));
  const left = Math.min(start, end);
  const width = Math.abs(end - start);
  const rise = Math.min(JUMP_RISE, Math.ceil(width / 2));
  const heightAt = (x: number) => Math.round(rise * Math.sqrt(1 - ((2 * x) / width - 1) ** 2));
  const arc = Array.from({ length: width + 1 }, (_, x) => {
    // Each column goes down to the next one outside, so that the steep ends have no holes.
    const outside = x < width / 2 ? Math.max(x - 1, 0) : Math.min(x + 1, width);
    const height = Math.max(heightAt(x) - heightAt(outside), 2);
    return { x: left + x, y: -JUMP_BASE - heightAt(x), width: 1, height };
  });
  const arrow = [7, 5, 3, 1].map((size, row) => ({
    x: end - (size - 1) / 2,
    y: row - JUMP_BASE - 1,
    width: size,
    height: 1,
  }));
  return hasArrow ? [...arc, ...arrow] : arc;
}

export function drawJump(
  graphics: Phaser.GameObjects.Graphics,
  scale: LineScale,
  lineY: number,
  jump: Jump,
  hasArrow: boolean,
): void {
  graphics.clear().fillStyle(C_JUMP);
  for (const { x, y, width, height } of placeJump(scale, jump, hasArrow))
    graphics.fillRect(x, lineY + y, width, height);
}

export function createNumberLine(
  host: WidgetHost,
  options: NumberLineWidget["options"],
): MathWidget {
  const { scene, top } = host;
  const { range, step, labelStep, answer, showsJump } = options;
  const [min, max] = range;
  const start = options.start ?? min;
  const lineY = top + (showsJump ? VALUE_GAP + ABOVE_LINE : VALUE_ROOM);
  let value = start;

  drawLine(scene, options, lineY);
  const jump = scene.add.graphics();
  const marker = scene.add
    .rectangle(LINE_X, lineY - 1, 5, 10, 0xffcc00)
    .setStrokeStyle(1, 0xffaa00);
  const valueText = scene.add
    .text(LINE_X, top, "", { ...withColor(BODY_LIGHT, C_INPUT), fontStyle: "bold" })
    .setOrigin(0.5, 0);

  function setValue(n: number) {
    value = n;
    marker.setX(toX(options, n));
    centerInPanel(valueText.setText(String(n)), toX(options, n));
    if (showsJump) drawJump(jump, options, lineY, { from: start, to: n }, false);
  }
  setValue(value);

  function moveToPointer(pointer: Phaser.Input.Pointer) {
    if (host.isResolved()) return;
    const raw = min + ((pointer.x - LINE_X) / LINE_W) * (max - min);
    setValue(clamp(Math.round(clamp(raw, min, max) / step) * step, min, max));
  }

  let dragging = false;
  scene.add
    .rectangle(CENTER_X, lineY, LINE_W + 16, 30, 0x000000, 0)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      dragging = true;
      moveToPointer(pointer);
    });
  scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
    if (dragging) moveToPointer(pointer);
  });
  const stopDragging = () => {
    dragging = false;
  };
  scene.input.on("pointerup", stopDragging);
  scene.input.on("pointerupoutside", stopDragging);

  function submit() {
    // No jump yet is like an empty box, and never the answer.
    if (showsJump && value === start) return;
    const result = host.submit(value);
    if (!result) return;
    marker.setFillStyle(result.correct ? 0x44cc44 : 0xcc4444);
    if (!result.correct) {
      scene.add
        .rectangle(toX(options, answer), marker.y, 5, 10, 0x44cc44, 0.6)
        .setStrokeStyle(1, 0x44cc44);
    }
  }

  return {
    // Keeps SUBMIT clear of the labels below the line.
    submitY: lineY + 24,
    handleKey(event) {
      if (event.key === "ArrowLeft") setValue(Math.max(value - step, min));
      else if (event.key === "ArrowRight") setValue(Math.min(value + step, max));
      else if (event.key === "ArrowDown") setValue(Math.max(value - labelStep, min));
      else if (event.key === "ArrowUp") setValue(Math.min(value + labelStep, max));
      else if (isConfirm(event)) submit();
    },
    typeAnswer(text) {
      const n = parseInt(text, 10);
      if (!isNaN(n)) setValue(n);
    },
    submit,
  };
}

function centerInPanel(text: Phaser.GameObjects.Text, x: number): Phaser.GameObjects.Text {
  const room = PANEL_W / 2 - TEXT_GAP - text.width / 2;
  return text.setX(clamp(x, CENTER_X - room, CENTER_X + room));
}

/** Both ends keep their label. */
function hideTouchingLabels(labels: Phaser.GameObjects.Text[]) {
  const last = labels[labels.length - 1];
  let right = -Infinity;
  for (const label of labels) {
    const { left, right: end } = label.getBounds();
    const isClear = left >= right + TEXT_GAP && end + TEXT_GAP <= last.getBounds().left;
    if (isClear || label === last) right = end;
    else label.setVisible(false);
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}
