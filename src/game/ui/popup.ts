import type { Scene } from "phaser";
import { playSound } from "../audio";
import { onSceneEvent } from "../sceneEvents";
import { SCREEN_H, SCREEN_W } from "../screen";
import { ignoreKeysUntilDrawn, type MenuKey } from "./keys";
import { addText, SMALL, withWrap } from "./textStyle";

// The windows of the menus. Sizes are measured in the baselines below baseline/ui.

const BORDER_TEXTURE = "borders";
const ARROW_TEXTURE = "menu-arrow";
/** The width of a window's border. */
export const BORDER = 6;
const BACKGROUND = 0xf8f8f8;
const OPENING_MS = 200;
/** A window starts at this share of its size. */
const OPENING_SIZE = 0.1;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Load the art of the windows. Call this in the preload of each scene that uses them. */
export function preloadPopupArt(scene: Scene): void {
  scene.load.image(BORDER_TEXTURE, "assets/ui/borders/borders.png");
  scene.load.image(ARROW_TEXTURE, "assets/ui/arrow.png");
}

/** `top` is where the letters start. The font has empty rows above them. */
export function addLine(scene: Scene, x: number, top: number, text: string) {
  return addText(scene, x, top - 4, text, SMALL);
}

/** The cursor of a menu. `right` is its tip, just before the text. */
export function addArrow(scene: Scene, right: number, centerY: number): Phaser.GameObjects.Image {
  return scene.add.image(right, centerY, ARROW_TEXTURE).setOrigin(1, 0.5);
}

/** A window with its border inside `rect`. */
export function addWindow(scene: Scene, { x, y, w, h }: Rect) {
  const [centerX, centerY] = [x + w / 2, y + h / 2];
  const slices = [BORDER, BORDER, BORDER, BORDER] as const;
  const background = scene.add.rectangle(
    centerX,
    centerY,
    w - 2 * BORDER,
    h - 2 * BORDER,
    BACKGROUND,
  );
  const border = scene.add.nineslice(centerX, centerY, BORDER_TEXTURE, undefined, w, h, ...slices);
  return { background, border };
}

/** Grow a window from its center, as upstream's PopUpMenu, and then call `onOpen`. */
export function openWindow(
  scene: Scene,
  rect: Rect,
  onOpen: () => void,
): Phaser.GameObjects.Container {
  const { background, border } = addWindow(scene, rect);
  const resize = (share: number) => {
    const [width, height] = [rect.w, rect.h].map((side) =>
      Math.max(2 * BORDER, Math.round(side * share)),
    );
    background.setSize(width - 2 * BORDER, height - 2 * BORDER).setOrigin(0.5);
    border.setSize(width, height);
  };
  resize(OPENING_SIZE);
  // By the clock. A tween runs late when frames get slow, and keys are lost until the window is open.
  const openedAt = performance.now();
  const stopGrowing = onSceneEvent(scene, "update", () => {
    const share = Math.min(1, (performance.now() - openedAt) / OPENING_MS);
    resize(OPENING_SIZE + share * (1 - OPENING_SIZE));
    if (share < 1) return;
    stopGrowing();
    ignoreKeysUntilDrawn(scene);
    onOpen();
  });
  return scene.add.container(0, 0, [border, background]);
}

const LINE_H = 9;

export interface Choices {
  /** Give each key press to this. Presses before the window is open are lost. */
  press: (key: MenuKey) => void;
  close: () => void;
}

/** A window in the middle with one choice per line. It stays open after a choice, until `close`. */
export function openChoices(
  scene: Scene,
  lines: string[],
  onChoose: (index: number) => void,
  onCancel: () => void,
): Choices {
  let selected = -1; // Nothing before the window is open.
  const labels = lines.map((line) => addLine(scene, 0, 0, line).setVisible(false));
  const w = Math.ceil(Math.max(...labels.map((label) => label.width))) + 2 * BORDER + 14;
  const h = lines.length * LINE_H + 2 * BORDER;
  const rect = { x: Math.round((SCREEN_W - w) / 2), y: Math.round((SCREEN_H - h) / 2), w, h };
  const top = (index: number) => rect.y + BORDER + 2 + index * LINE_H;

  const arrow = addArrow(scene, rect.x + BORDER + 8, 0).setVisible(false);
  const select = (index: number) => {
    selected = index;
    arrow.setY(top(index) + 2);
  };
  const window = openWindow(scene, rect, () => {
    select(0);
    labels.forEach((label, i) => label.setPosition(rect.x + BORDER + 11, top(i) - 4));
    for (const child of [...labels, arrow]) window.add(child.setVisible(true));
  });
  return {
    press: (key) => {
      if (selected < 0) return;
      if (key === "confirm") return onChoose(selected);
      if (key === "back") return onCancel();
      if (key !== "up" && key !== "down") return;
      select((selected + (key === "up" ? lines.length - 1 : 1)) % lines.length);
      playSound("sound_menu_select");
    },
    close: () => {
      selected = -1;
      window.destroy();
      for (const child of [...labels, arrow]) child.destroy();
    },
  };
}

const TEXT_BOX = { x: 26, y: 108, w: 205, h: 36 };

function openTextBox(scene: Scene, text: string, box: Rect, onOpen = () => {}) {
  const window = openWindow(scene, box, () => {
    const style = withWrap(SMALL, box.w - 2 * BORDER - 2);
    window.add(addText(scene, box.x + BORDER + 1, box.y + BORDER - 2, text, style));
    onOpen();
  });
  return window;
}

/**
 * Asks a question that NO answers first, so keys that a player mashes change nothing.
 * Give each key press to the returned function until `onAnswer`.
 */
export function askYesNo(
  scene: Scene,
  question: string,
  onAnswer: (isYes: boolean) => void,
  box = TEXT_BOX,
): (key: MenuKey) => void {
  const text = openTextBox(scene, question, box);
  const answer = (isYes: boolean) => {
    text.destroy();
    choices.close();
    onAnswer(isYes);
  };
  const choices = openChoices(
    scene,
    ["NO", "YES"],
    (index) => answer(index === 1),
    () => answer(false),
  );
  return choices.press;
}

/** Shows a text until confirm. Give each key press to the returned function until `onClose`. */
export function showMessage(
  scene: Scene,
  text: string,
  onClose: () => void,
): (key: MenuKey) => void {
  let isOpen = false;
  const window = openTextBox(scene, text, TEXT_BOX, () => (isOpen = true));
  return (key) => {
    if (!isOpen || key !== "confirm") return;
    isOpen = false;
    window.destroy();
    onClose();
  };
}
