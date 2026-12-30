import type { Scene } from "phaser";
import type { Answer, GradeResult } from "../../data/problems";
import { SCREEN_W } from "../../screen";

export const PANEL_W = SCREEN_W - 16;
export const CENTER_X = SCREEN_W / 2;

export const C_HINT = "#88aacc";
export const C_INPUT = "#ffcc00";
export const C_RIGHT = "#44cc44";
export const C_WRONG = "#cc4444";

/** What MathProblemScene gives to a widget. */
export interface WidgetHost {
  scene: Scene;
  /** The widget draws nothing above this y. */
  top: number;
  isResolved(): boolean;
  /**
   * Grades the answer and starts to close the scene. Returns null if the problem is resolved.
   * `reported` is the value for the debug event, if it is not the answer itself.
   */
  submit(answer: Answer, reported?: string | number): GradeResult | null;
}

/** The answer area of a problem. The scene sends it input only until the problem is resolved. */
export interface MathWidget {
  /** Center of the SUBMIT button. The HINT button goes below it. Without this, there are no buttons. */
  submitY?: number;
  /** Top of the hint text. Without this, hints do not show. */
  hintTextY?: number;
  handleKey(event: KeyboardEvent): void;
  /** Sets the answer from the debug bridge. */
  typeAnswer(text: string): void;
  /** Submits the current answer. Does nothing if there is no answer. */
  submit(): void;
  /** Typed text, for the debug state. */
  typedText?(): string;
}

export function highlightButton(buttons: Phaser.GameObjects.Text[], selected: number): void {
  buttons.forEach((b, i) => b.setBackgroundColor(i === selected ? "#555599" : "#333355"));
}

export function markButton(button: Phaser.GameObjects.Text, correct: boolean): void {
  button.setBackgroundColor(correct ? "#225522" : "#552222");
  button.setColor(correct ? C_RIGHT : C_WRONG);
}
