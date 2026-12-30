import { BODY_LIGHT, withColor } from "../../ui/textStyle";
import { C_INPUT, CENTER_X, type MathWidget, type WidgetHost } from "./widget";

export function createNumericInput(host: WidgetHost): MathWidget {
  const { scene, top } = host;
  let typed = "";

  const inputY = top + 7;
  scene.add.rectangle(CENTER_X, inputY, 56, 14, 0x222244).setStrokeStyle(1, 0x6666aa);
  const answerText = scene.add
    .text(CENTER_X, inputY, "_", withColor(BODY_LIGHT, C_INPUT))
    .setOrigin(0.5);

  function setTyped(text: string) {
    typed = text;
    answerText.setText(typed || "_");
  }

  function submit() {
    if (typed === "") return;
    host.submit(parseInt(typed, 10), typed);
  }

  const submitY = inputY + 18;
  return {
    submitY,
    hintTextY: submitY + 28,
    handleKey(event) {
      if (event.key >= "0" && event.key <= "9") {
        if (typed.length < 5) setTyped(typed + event.key);
      } else if (event.key === "Backspace") {
        setTyped(typed.slice(0, -1));
      } else if (event.key === "Enter") {
        submit();
      }
    },
    typeAnswer: setTyped,
    submit,
    typedText: () => typed,
  };
}
