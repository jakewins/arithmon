import type { NumberLineWidget } from "../../data/problems";
import { addText, BODY_LIGHT, withColor } from "../../ui/textStyle";
import { C_HINT, C_INPUT, CENTER_X, type MathWidget, PANEL_W, type WidgetHost } from "./widget";

const LINE_W = PANEL_W - 24;
const LINE_X = CENTER_X - LINE_W / 2;

export function createNumberLine(
  host: WidgetHost,
  { range: [min, max], step, labelStep, answer }: NumberLineWidget["options"],
): MathWidget {
  const { scene, top } = host;
  const lineY = top + 18;
  let value = min;

  scene.add.rectangle(CENTER_X, lineY, LINE_W, 2, 0x6688aa);

  const stops = (max - min) / step;
  for (let i = 0; i <= stops; i++) {
    const stop = min + i * step;
    const x = LINE_X + (i / stops) * LINE_W;
    const isLabel = (stop - min) % labelStep === 0;
    scene.add.rectangle(x, lineY, 1, isLabel ? 8 : 4, 0x6688aa);
    if (isLabel) {
      addText(scene, x, lineY + 8, String(stop), withColor(BODY_LIGHT, C_HINT)).setOrigin(0.5, 0);
    }
  }

  const marker = scene.add
    .rectangle(LINE_X, lineY - 1, 5, 10, 0xffcc00)
    .setStrokeStyle(1, 0xffaa00);
  const valueText = scene.add
    .text(LINE_X, top, String(min), { ...withColor(BODY_LIGHT, C_INPUT), fontStyle: "bold" })
    .setOrigin(0.5, 0);

  function xOf(n: number): number {
    return LINE_X + ((n - min) / (max - min)) * LINE_W;
  }

  function setValue(n: number) {
    value = n;
    marker.setX(xOf(n));
    valueText.setX(xOf(n)).setText(String(n));
  }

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
  scene.input.on("pointerup", () => {
    dragging = false;
  });

  function submit() {
    const result = host.submit(value);
    if (!result) return;
    marker.setFillStyle(result.correct ? 0x44cc44 : 0xcc4444);
    if (!result.correct) {
      scene.add.rectangle(xOf(answer), marker.y, 5, 10, 0x44cc44, 0.6).setStrokeStyle(1, 0x44cc44);
    }
  }

  return {
    // Keeps SUBMIT clear of the labels below the line.
    submitY: lineY + 24,
    handleKey(event) {
      if (event.key === "ArrowLeft") setValue(Math.max(value - step, min));
      else if (event.key === "ArrowRight") setValue(Math.min(value + step, max));
      else if (event.key === "Enter") submit();
    },
    typeAnswer(text) {
      const n = parseInt(text, 10);
      if (!isNaN(n)) setValue(n);
    },
    submit,
  };
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}
