import { playSound } from "../../audio";
import { debugBridge } from "../../debug";
import { t } from "../../i18n";
import { SCREEN_H, SCREEN_W } from "../../screen";
import { ARROW_KEYS, KeyHold, onKeyPress } from "../../ui/keys";
import type { Direction } from "../types";
import { ChoiceMenu } from "./choiceMenu";
import { WindowCanvas } from "./window";

// Places from baseline/ui/name-entry, for the 256x144 screen.
const PROMPT = { x: 50, y: 20 };
const NAME = { x: 90, y: 30 };
const LETTERS_LEFT = { x: 176, y: 30 };
const KEYS = { x: 17.4, y: 55.2, columnW: 17.8, rowH: 13.4 };
/** Where the arrow is, from the top left corner of its key. */
const ARROW = { x: -6, y: -2.2 };

const COLUMNS = 13;
const NAME_LIMIT = 15;
const REPEAT_DELAY = 0.5;
const REPEAT_INTERVAL = 0.08;
/** A letter that is held for longer opens the menu with its other forms. */
const FORMS_DELAY = 1;

const CONFIRM_KEYS = { " ": 32, Enter: 13 };

/** upstream/mods/npc_names.yaml. The neutral ones, because upstream never stores the gender. */
const RANDOM_NAMES = [
  "Penguin",
  "Pulsar",
  "Pebble",
  "Zephyr",
  "Indigo",
  "Linus",
  "Ubuntu",
  "Fedora",
  "Solus",
  "Debian",
];

/** The screen where the player picks or types a name. */
export class NameEntry {
  /** Set when the player is finished. */
  result?: string;

  private letters = [...t("menu_alphabet")];
  private keys = [...this.letters, "←", "END", t("random").toUpperCase()];
  private selected = 0;
  private isTooLong = false;
  /** The last key was a typed letter, so SPACE is a space and not the confirm key. */
  private isTyping = false;
  private canvas: WindowCanvas;
  private forms?: ChoiceMenu;
  private arrows: Record<Direction, Phaser.Input.Keyboard.Key>;
  private confirmKeys: Record<keyof typeof CONFIRM_KEYS, Phaser.Input.Keyboard.Key>;
  private arrowHold = new KeyHold();
  private heldArrow: Direction = "up";
  private nextRepeat = 0;
  private confirmHold = new KeyHold();
  private stopListening?: () => void;

  constructor(
    private scene: Phaser.Scene,
    private name: string,
  ) {
    this.canvas = new WindowCanvas(scene);
    const keyboard = scene.input.keyboard!;
    this.arrows = {
      up: keyboard.addKey(ARROW_KEYS.up),
      down: keyboard.addKey(ARROW_KEYS.down),
      left: keyboard.addKey(ARROW_KEYS.left),
      right: keyboard.addKey(ARROW_KEYS.right),
    };
    this.confirmKeys = {
      " ": keyboard.addKey(CONFIRM_KEYS[" "]),
      Enter: keyboard.addKey(CONFIRM_KEYS.Enter),
    };
    this.listen();
  }

  update(dt: number, hasFocus: boolean): void {
    if (this.forms) this.updateForms(this.forms, dt, hasFocus);
    else this.updateHeldKeys(dt);
    const state = `${this.selected} ${this.isTooLong} ${this.name}`;
    this.canvas.paint(state, (zoom) => this.draw(zoom));
  }

  destroy(): void {
    this.stopListening?.();
    this.forms?.destroy();
    this.canvas.destroy();
  }

  private listen(): void {
    this.stopListening = onKeyPress(this.scene, (event) => this.press(event));
  }

  private press(event: KeyboardEvent): void {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.result !== undefined) return;
    const { key } = event;
    switch (key) {
      case "ArrowUp":
        return this.pressArrow("up");
      case "ArrowDown":
        return this.pressArrow("down");
      case "ArrowLeft":
        return this.pressArrow("left");
      case "ArrowRight":
        return this.pressArrow("right");
      case "Backspace":
        return this.setName(this.name.slice(0, -1));
      case " ":
        return this.isTyping ? this.add(" ") : this.confirm(key);
      case "Enter":
        return this.confirm(key);
      default:
        if (!this.letters.includes(key)) return;
        this.isTyping = true;
        this.add(key);
    }
  }

  private pressArrow(direction: Direction): void {
    this.isTyping = false;
    this.confirmHold.stop();
    this.heldArrow = direction;
    this.nextRepeat = REPEAT_DELAY;
    this.arrowHold.start(this.arrows[direction]);
    this.move(direction);
  }

  /** Left and right go through the rows, up and down through the columns. */
  private move(direction: Direction): void {
    const count = this.keys.length;
    let next = this.selected;
    if (direction === "left") next = (next + count - 1) % count;
    else if (direction === "right") next = (next + 1) % count;
    else {
      const byColumn = [...this.keys.keys()].sort((a, b) => (a % COLUMNS) - (b % COLUMNS) || a - b);
      const place = byColumn.indexOf(next) + (direction === "up" ? -1 : 1);
      next = byColumn[place] ?? next;
    }
    if (next === this.selected) return;
    this.selected = next;
    playSound("sound_menu_select");
    debugBridge.emit("name_entry_moved", { key: this.keys[next] });
  }

  private confirm(key: keyof typeof CONFIRM_KEYS): void {
    this.arrowHold.stop();
    const letter = this.letters[this.selected];
    if (letter !== undefined) {
      this.add(letter);
      this.confirmHold.start(this.confirmKeys[key]);
      return;
    }
    switch (this.selected - this.letters.length) {
      case 0:
        return this.setName(this.name.slice(0, -1));
      case 1:
        if (this.name !== "") this.result = this.name;
        return;
      case 2:
        return this.setName(RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)]);
    }
  }

  private add(letter: string): void {
    // Upstream takes it. But nobody can see a name of spaces.
    if (letter === " " && this.name === "") return;
    if (this.name.length < NAME_LIMIT) this.setName(this.name + letter);
    else this.isTooLong = true;
  }

  private setName(name: string): void {
    this.name = name;
    this.isTooLong = false;
    debugBridge.emit("name_entry_changed", { name });
  }

  private updateHeldKeys(dt: number): void {
    if (this.arrowHold.update(dt) >= this.nextRepeat && this.nextRepeat > 0) {
      this.nextRepeat += REPEAT_INTERVAL;
      this.move(this.heldArrow);
    }
    if (this.confirmHold.update(dt) <= FORMS_DELAY) return;
    this.confirmHold.stop();
    this.stopListening?.();
    // English has no other forms, so this menu only offers the letter itself, as upstream.
    this.forms = new ChoiceMenu(this.scene, [this.letters[this.selected]], false);
  }

  private updateForms(forms: ChoiceMenu, dt: number, hasFocus: boolean): void {
    forms.update(dt, hasFocus, false);
    if (!forms.result) return;
    forms.destroy();
    this.forms = undefined;
    this.add(this.letters[this.selected]);
    this.listen();
  }

  private draw(zoom: number): void {
    this.canvas.fill("#f8f8f8", { x: 0, y: 0, w: SCREEN_W * zoom, h: SCREEN_H * zoom });
    this.drawText(t("input_name"), PROMPT, zoom);
    this.drawText(this.isTooLong ? t("alert_text") : this.name, NAME, zoom);
    this.drawText(String(NAME_LIMIT - this.name.length), LETTERS_LEFT, zoom);
    for (const [i, key] of this.keys.entries()) {
      const x = KEYS.x + (i % COLUMNS) * KEYS.columnW;
      const y = KEYS.y + Math.floor(i / COLUMNS) * KEYS.rowH;
      this.drawText(key, { x, y }, zoom, "#c0c0c0");
      if (i !== this.selected) continue;
      this.canvas.arrow(Math.round((x + ARROW.x) * zoom), Math.round((y + ARROW.y) * zoom), zoom);
    }
  }

  private drawText(
    text: string,
    place: { x: number; y: number },
    zoom: number,
    shadowColor = "#606060",
  ): void {
    const [x, y] = [Math.round(place.x * zoom), Math.round(place.y * zoom)];
    const shadow = Math.floor(zoom / 2);
    this.canvas.text(text, x + shadow, y + shadow, shadowColor, zoom);
    this.canvas.text(text, x, y, "#000000", zoom);
  }
}
