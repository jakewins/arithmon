import type { Scene } from "phaser";
import { playSound } from "../audio";
import type { MenuKey } from "./keys";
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
  scene.tweens.addCounter({
    from: OPENING_SIZE,
    to: 1,
    duration: OPENING_MS,
    onUpdate: (tween) => resize(tween.getValue() ?? 1),
    onComplete: onOpen,
  });
  return scene.add.container(0, 0, [border, background]);
}

const QUESTION = { x: 26, y: 108, w: 205, h: 36 };
const ANSWERS = { x: 108, y: 58, w: 40, h: 29 };
const ANSWER_H = 9;

/**
 * Asks a question that NO answers first, so keys that a player mashes change nothing.
 * Give each key press to the returned function until `onAnswer`. Presses before both windows are open are lost.
 */
export function askYesNo(
  scene: Scene,
  question: string,
  onAnswer: (isYes: boolean) => void,
  box = QUESTION,
): (key: MenuKey) => void {
  let isOpen = false;
  let isYes = false;
  const text = openWindow(scene, box, () => {
    const style = withWrap(SMALL, box.w - 2 * BORDER - 2);
    text.add(addText(scene, box.x + BORDER + 1, box.y + BORDER - 2, question, style));
  });
  const arrow = addArrow(scene, ANSWERS.x + 13, 0).setVisible(false);
  const moveArrow = () => arrow.setY(ANSWERS.y + BORDER + 4 + (isYes ? ANSWER_H : 0));
  moveArrow();
  const answers = openWindow(scene, ANSWERS, () => {
    const [x, y] = [ANSWERS.x + 16, ANSWERS.y + BORDER + 1];
    answers.add([addLine(scene, x, y, "NO"), addLine(scene, x, y + ANSWER_H, "YES"), arrow]);
    arrow.setVisible(true);
    isOpen = true;
  });
  return (key) => {
    if (!isOpen) return;
    if (key === "up" || key === "down") {
      isYes = !isYes;
      playSound("sound_menu_select");
      moveArrow();
    } else if (key === "confirm" || key === "back") {
      isOpen = false;
      text.destroy();
      answers.destroy();
      onAnswer(key === "confirm" && isYes);
    }
  };
}
