import type { Scene } from "phaser";
import { onSceneEvent } from "../sceneEvents";
import { addText } from "./textStyle";

/** As upstream's letter_time. */
const LETTER_MS = 20;

/** How many letters to show after `ms`. A text that stays only shortly is complete after half of that time. */
export function lettersAfter(ms: number, length: number, staysFor: number): number {
  const all = Math.min(length * LETTER_MS, staysFor / 2);
  return ms >= all ? length : Math.floor((ms / all) * length);
}

/** A text that appears letter by letter. Its words are on their lines from the start. */
export class TypedText {
  private shown: Phaser.GameObjects.Text;
  private full = "";
  private staysFor = 0;
  private age = Infinity;

  constructor(scene: Scene, x: number, y: number, style: Phaser.Types.GameObjects.Text.TextStyle) {
    this.shown = addText(scene, x, y, "", style);
    onSceneEvent(scene, "update", (_time: number, delta: number) => this.update(delta));
  }

  /** The whole text, also while only a part of it is there to see. */
  get text(): string {
    return this.full;
  }

  /** Shows the whole text at once. */
  setText(text: string): this {
    this.full = text;
    this.finish();
    return this;
  }

  /** `staysFor` is how long the text will be there, in ms. */
  type(text: string, staysFor: number): void {
    this.full = text;
    this.staysFor = staysFor;
    this.age = 0;
    this.shown.setText("");
  }

  finish(): void {
    this.age = Infinity;
    this.shown.setText(this.full);
  }

  setWordWrapWidth(width: number): this {
    this.shown.setWordWrapWidth(width);
    return this;
  }

  setVisible(isVisible: boolean): this {
    this.shown.setVisible(isVisible);
    return this;
  }

  setDepth(depth: number): this {
    this.shown.setDepth(depth);
    return this;
  }

  private update(delta: number): void {
    if (this.age === Infinity) return;
    this.age += delta;
    const lines = this.shown.getWrappedText(this.full).join("\n");
    const count = lettersAfter(this.age, lines.length, this.staysFor);
    if (count === lines.length) this.finish();
    else this.shown.setText(lines.slice(0, count));
  }
}
