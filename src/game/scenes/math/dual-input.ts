import type { DualInputWidget } from "../../data/problems";
import { addText, BODY_LIGHT, withColor } from "../../ui/textStyle";
import { C_HINT, C_INPUT, CENTER_X, type MathWidget, type WidgetHost } from "./widget";

const BOX_W = 40;
const GAP = 12;

export function createDualInput(
  host: WidgetHost,
  { labels }: DualInputWidget["options"],
): MathWidget {
  const { scene, top } = host;
  const inputY = top + 18;
  const xs = [CENTER_X - GAP - BOX_W / 2, CENTER_X + GAP + BOX_W / 2];
  const typed = ["", ""];
  let active = 0;

  // Phaser text boxes include line leading, so a top origin keeps the labels below `top`.
  xs.forEach((x, i) =>
    addText(scene, x, top, labels[i], withColor(BODY_LIGHT, C_HINT)).setOrigin(0.5, 0),
  );
  const boxes = xs.map((x, i) =>
    scene.add
      .rectangle(x, inputY, BOX_W, 14, 0x222244)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => focus(i)),
  );
  const texts = xs.map((x) =>
    scene.add.text(x, inputY, "_", withColor(BODY_LIGHT, C_INPUT)).setOrigin(0.5),
  );
  focus(0);

  function focus(field: number) {
    active = field;
    boxes.forEach((box, i) =>
      box.setStrokeStyle(i === active ? 2 : 1, i === active ? 0xffcc00 : 0x6666aa),
    );
  }

  function setTyped(field: number, text: string) {
    typed[field] = text;
    texts[field].setText(text || "_");
  }

  function submit() {
    if (typed[0] === "" || typed[1] === "") return;
    const first = parseInt(typed[0], 10);
    const second = parseInt(typed[1], 10);
    host.submit([first, second], `${first},${second}`);
  }

  const submitY = inputY + 18;
  return {
    submitY,
    hintTextY: submitY + 28,
    handleKey(event) {
      if (event.key === "Tab") {
        event.preventDefault();
        focus(active === 0 ? 1 : 0);
      } else if (event.key >= "0" && event.key <= "9") {
        if (typed[active].length < 3) setTyped(active, typed[active] + event.key);
      } else if (event.key === "Backspace") {
        setTyped(active, typed[active].slice(0, -1));
      } else if (event.key === "Enter") {
        submit();
      }
    },
    /** `text` is both numbers with a comma between them, such as "1,7". */
    typeAnswer(text) {
      const parts = text.split(",");
      setTyped(0, parts[0] ?? "");
      setTyped(1, parts[1] ?? "");
    },
    submit,
  };
}
