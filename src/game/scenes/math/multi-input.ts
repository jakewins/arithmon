import type { MultiInputWidget } from "../../data/problems";
import { addText, BODY_LIGHT, withColor } from "../../ui/textStyle";
import { C_HINT, C_INPUT, CENTER_X, isConfirm, type MathWidget, type WidgetHost } from "./widget";

const BOX_W = 40;
/** From one box to the next. "hundreds" is 64 px wide and still clear of "tens". */
const SPACING = 64;

/** A row of number boxes, each with a label above it. */
export function createMultiInput(
  host: WidgetHost,
  { fields }: MultiInputWidget["options"],
): MathWidget {
  const { scene, top } = host;
  const inputY = top + 18;
  const last = fields.length - 1;
  const xs = fields.map((_, i) => CENTER_X + (i - last / 2) * SPACING);
  const typed = fields.map(() => "");
  let active = 0;

  // Phaser text boxes include line leading, so a top origin keeps the labels below `top`.
  fields.forEach(({ label }, i) =>
    addText(scene, xs[i], top, label, withColor(BODY_LIGHT, C_HINT)).setOrigin(0.5, 0),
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

  /** After the last box comes the first one again. */
  function moveBy(steps: number) {
    focus((active + steps + fields.length) % fields.length);
  }

  function setTyped(field: number, text: string) {
    typed[field] = text;
    texts[field].setText(text || "_");
  }

  /** Goes to the first empty box if there is one. */
  function submit() {
    const empty = typed.indexOf("");
    if (empty >= 0) focus(empty);
    else host.submit(typed.map(Number), typed.join(","));
  }

  return {
    submitY: inputY + 18,
    handleKey(event) {
      if (event.key === "Tab") {
        moveBy(event.shiftKey ? -1 : 1);
      } else if (event.key === "ArrowRight") {
        moveBy(1);
      } else if (event.key === "ArrowLeft") {
        moveBy(-1);
      } else if (event.key >= "0" && event.key <= "9") {
        if (typed[active].length < 3) setTyped(active, typed[active] + event.key);
      } else if (event.key === "Backspace") {
        setTyped(active, typed[active].slice(0, -1));
      } else if (isConfirm(event) && !event.repeat) {
        // A held key must not run through the boxes and submit.
        if (active === last) submit();
        // An early confirm must not put the tens in the box for the ones.
        else if (typed[active] !== "") moveBy(1);
      }
    },
    /** `text` is the numbers with commas between them, such as "7,0,6". */
    typeAnswer(text) {
      const parts = text.split(",");
      fields.forEach((_, i) => setTyped(i, parts[i] ?? ""));
    },
    submit,
  };
}
