import { toDisplayText, type DropdownWidget } from "../../data/problems";
import { BODY_LIGHT, withColor } from "../../ui/textStyle";
import {
  C_HINT,
  C_INPUT,
  C_RIGHT,
  C_WRONG,
  CENTER_X,
  type MathWidget,
  type WidgetHost,
} from "./widget";

const ITEM_H = 14;
const CHAR_W = 8;

export function createDropdown(
  host: WidgetHost,
  { placeholder, choices }: DropdownWidget["options"],
): MathWidget {
  const { scene } = host;
  const boxY = host.top + 9;
  const longest = Math.max(...choices.map(({ content }) => toDisplayText(content).length));
  const boxW = Math.max(88, longest * CHAR_W + 24);
  let selected: string | null = null;
  let listObjects: Phaser.GameObjects.GameObject[] = [];
  // Only the arrow keys move this; a click or the debug bridge does not.
  let keyIndex = -1;

  scene.add
    .rectangle(CENTER_X, boxY, boxW, 16, 0x222244)
    .setStrokeStyle(2, 0x4488cc)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", () => {
      if (host.isResolved()) return;
      if (listObjects.length > 0) closeList();
      else openList();
    });
  const boxText = scene.add
    .text(CENTER_X, boxY, placeholder, { ...withColor(BODY_LIGHT, C_HINT), fontStyle: "bold" })
    .setOrigin(0.5);

  function openList() {
    const listH = choices.length * ITEM_H + 4;
    const listY = boxY + 12;
    const background = scene.add
      .rectangle(CENTER_X, listY + listH / 2, boxW + 8, listH, 0x111133, 0.96)
      .setStrokeStyle(1, 0x4488cc)
      .setDepth(10);
    const items = choices.map((choice, i) =>
      scene.add
        .text(CENTER_X, listY + 2 + i * ITEM_H + ITEM_H / 2, toDisplayText(choice.content), {
          ...BODY_LIGHT,
          backgroundColor: "#333355",
          padding: { x: 6, y: 2 },
          fixedWidth: boxW - 8,
          align: "center",
        })
        .setOrigin(0.5)
        .setDepth(11)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => select(i)),
    );
    listObjects = [background, ...items];
  }

  function closeList() {
    listObjects.forEach((o) => o.destroy());
    listObjects = [];
  }

  function select(index: number) {
    selected = choices[index].content;
    boxText.setText(toDisplayText(selected)).setColor(C_INPUT);
    closeList();
  }

  function submit() {
    if (selected === null) return;
    const result = host.submit(selected);
    if (!result) return;
    closeList();
    boxText.setColor(result.correct ? C_RIGHT : C_WRONG);
  }

  const submitY = boxY + 22;
  return {
    submitY,
    hintTextY: submitY + 26,
    handleKey(event) {
      const n = choices.length;
      if (event.key === "ArrowDown") {
        keyIndex = (keyIndex + 1) % n;
        select(keyIndex);
      } else if (event.key === "ArrowUp") {
        keyIndex = (keyIndex - 1 + n) % n;
        select(keyIndex);
      } else if (event.key === "Enter" || event.key === " " || event.key === "z") {
        submit();
      }
    },
    /** `text` is the index of a choice, from 0. */
    typeAnswer(text) {
      const index = parseInt(text, 10);
      if (choices[index]) select(index);
    },
    submit,
  };
}
