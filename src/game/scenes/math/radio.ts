import { toDisplayText, type RadioWidget } from "../../data/problems";
import { BODY_LIGHT } from "../../ui/textStyle";
import {
  CENTER_X,
  highlightButton,
  markButton,
  type MathWidget,
  PANEL_W,
  type WidgetHost,
} from "./widget";

const ROW_H = 14;
const GRID_W = PANEL_W - 32;
const COLUMN_GAP = 4;
/** The longest choice that fits in half the width. */
const SHORT_CHOICE = 11;

export function createRadio(host: WidgetHost, { choices }: RadioWidget["options"]): MathWidget {
  let highlighted = 0;
  let typed = "";

  const labels = choices.map(({ content }) => toDisplayText(content));
  const columns = labels.every((label) => label.length <= SHORT_CHOICE) ? 2 : 1;
  const rows = Math.ceil(choices.length / columns);
  const buttonW = (GRID_W - (columns - 1) * COLUMN_GAP) / columns;

  // In reading order: left to right, then down.
  const buttons = labels.map((label, i) => {
    const x = CENTER_X - GRID_W / 2 + (i % columns) * (buttonW + COLUMN_GAP);
    return host.scene.add
      .text(x, host.top + Math.floor(i / columns) * ROW_H, label, {
        ...BODY_LIGHT,
        backgroundColor: "#333355",
        padding: { x: 6, y: 2 },
        fixedWidth: buttonW,
        align: "center",
      })
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => choose(i));
  });
  highlight(0);

  function highlight(index: number) {
    highlighted = index;
    highlightButton(buttons, index);
  }

  /** Moves in reading order. After the last choice comes the first. */
  function moveAcross(step: 1 | -1) {
    highlight((highlighted + step + buttons.length) % buttons.length);
  }

  function moveDown(step: 1 | -1) {
    if (rows === 1) return moveAcross(step);
    const row = (Math.floor(highlighted / columns) + step + rows) % rows;
    // With three choices the last cell is empty.
    highlight(Math.min(row * columns + (highlighted % columns), buttons.length - 1));
  }

  function choose(index: number) {
    const result = host.submit(choices[index].content);
    if (!result) return;
    markButton(buttons[index], result.correct);
    if (result.correct) return;
    choices.forEach((choice, i) => {
      if (choice.correct) markButton(buttons[i], true);
    });
  }

  return {
    handleKey(event) {
      if (event.key === "ArrowDown") moveDown(1);
      else if (event.key === "ArrowUp") moveDown(-1);
      else if (event.key === "ArrowRight") moveAcross(1);
      else if (event.key === "ArrowLeft") moveAcross(-1);
      else if (event.key === "Enter" || event.key === " " || event.key === "z") choose(highlighted);
    },
    /** `text` is the index of a choice, from 0. */
    typeAnswer(text) {
      typed = text;
    },
    submit() {
      const index = parseInt(typed, 10);
      if (!isNaN(index)) choose(index);
    },
    typedText: () => typed,
  };
}
