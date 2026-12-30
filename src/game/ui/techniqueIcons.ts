import type { Scene } from "phaser";
import { TECHNIQUES, type TechniqueDef, type TechniqueRange } from "../data/techniques";
import { addText, SMALL, withColor } from "./textStyle";

// Drawn by us: upstream names no source for its pictures of the ranges and speeds.

/** Upstream's short words and like colours. */
const RANGES: Record<TechniqueRange, [word: string, color: number]> = {
  melee: ["MELEE", 0xb82020],
  touch: ["TOUCH", 0xb05a10],
  ranged: ["RANGD", 0x2060b0],
  reach: ["REACH", 0x207840],
  reliable: ["RELIA", 0x506070],
  special: ["SPEC", 0x7a2a90],
};

/** 34x9. */
export function addRangeLabel(scene: Scene, x: number, y: number, range: TechniqueRange) {
  const [word, color] = RANGES[range];
  const text = addText(scene, 17, 4.5, word, withColor(SMALL, "#ffffff")).setOrigin(0.5);
  return scene.add.container(x, y, [scene.add.rectangle(0, 0, 34, 9, color).setOrigin(0), text]);
}

const SLOW = 0xc04050;
const FAST = 0x50a820;
const NORMAL = 0x506070;

/** 14x8. Up to three arrows to the left for slow, or to the right for fast, and a bar for normal. */
export function addSpeedIcon(scene: Scene, x: number, y: number, speed: number) {
  const icon = scene.add.graphics({ x, y });
  if (speed === 0) return icon.fillStyle(NORMAL).fillRect(5, 0, 3, 8);
  icon.fillStyle(speed < 0 ? SLOW : FAST);
  for (let i = 0; i < Math.abs(speed); i++) {
    const [base, tip] = speed < 0 ? [i * 5 + 4, i * 5] : [i * 5, i * 5 + 4];
    icon.fillTriangle(base, 0, base, 8, tip, 4);
  }
  return icon;
}

/** Its power for the player to read, or 0 if its power hurts no one. */
export function shownPower({ power, effects }: TechniqueDef): number {
  const hide = effects.find((e) => e.kind === "hide");
  if (hide) return TECHNIQUES[hide.landing].power;
  return effects.some((e) => ["damage", "splash", "multi"].includes(e.kind)) ? power : 0;
}
