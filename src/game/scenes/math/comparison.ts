import type { ComparisonWidget } from "../../data/problems";
import { addText, BIG_LIGHT } from "../../ui/textStyle";
import { CENTER_X, highlightButton, markButton, type MathWidget, type WidgetHost } from "./widget";

const SYMBOLS = [">", "=", "<"] as const;
const BUTTON_SPACING = 26;
/** From the middle of the screen to that of a number, which has up to three digits. */
const NUMBER_DISTANCE = 72;

export function createComparison(
  host: WidgetHost,
  { left, right, answer }: ComparisonWidget["options"],
): MathWidget {
  const { scene, top } = host;
  let highlighted = 0;
  let typed = "";

  const bigBold: Phaser.Types.GameObjects.Text.TextStyle = { ...BIG_LIGHT, fontStyle: "bold" };
  addText(scene, CENTER_X - NUMBER_DISTANCE, top, left, bigBold).setOrigin(0.5, 0);
  addText(scene, CENTER_X + NUMBER_DISTANCE, top, right, bigBold).setOrigin(0.5, 0);

  const buttons = SYMBOLS.map((symbol, i) =>
    scene.add
      .text(CENTER_X + (i - 1) * BUTTON_SPACING, top, symbol, {
        ...bigBold,
        backgroundColor: "#333355",
        padding: { x: 4, y: 3 },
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
    const result = host.submit(SYMBOLS[index]);
    if (!result) return;
    // The debug bridge can send an index that has no button.
    if (buttons[index]) markButton(buttons[index], result.correct);
    if (!result.correct) markButton(buttons[SYMBOLS.indexOf(answer)], true);
  }

  return {
    handleKey(event) {
      const n = buttons.length;
      const typedSymbol = SYMBOLS.findIndex((symbol) => symbol === event.key);
      if (typedSymbol >= 0) choose(typedSymbol);
      else if (event.key === "ArrowRight" || event.key === "ArrowDown")
        highlight((highlighted + 1) % n);
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
        highlight((highlighted - 1 + n) % n);
      else if (event.key === "Enter" || event.key === " " || event.key === "z") choose(highlighted);
    },
    /** `text` is the index of a symbol: 0 is ">", 1 is "=", 2 is "<". */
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
