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

export function createRadio(host: WidgetHost, { choices }: RadioWidget["options"]): MathWidget {
  let highlighted = 0;
  let typed = "";

  const buttons = choices.map((choice, i) =>
    host.scene.add
      .text(CENTER_X, host.top + i * ROW_H, toDisplayText(choice.content), {
        ...BODY_LIGHT,
        backgroundColor: "#333355",
        padding: { x: 6, y: 2 },
        fixedWidth: PANEL_W - 32,
        align: "center",
      })
      .setOrigin(0.5, 0)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => choose(i)),
  );
  highlight(0);

  function highlight(index: number) {
    highlighted = index;
    highlightButton(buttons, index);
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
    marksRightAnswer: true,
    handleKey(event) {
      const n = buttons.length;
      if (event.key === "ArrowDown") highlight((highlighted + 1) % n);
      else if (event.key === "ArrowUp") highlight((highlighted - 1 + n) % n);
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
