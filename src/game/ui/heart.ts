import type { Scene } from "phaser";
import { heartThirds } from "../model/bond";

// Drawn by us: upstream names no source for its hearts.

const RED = 0xc01830;
const GREY = 0x909090;

const HEART = [
  ".##...##.",
  "####.####",
  "#########",
  "#########",
  ".#######.",
  "..#####..",
  "...###...",
  "....#....",
];

/** A heart of 9x8 for the bond, red from the left. */
export function addHeart(scene: Scene, x: number, y: number, bond: number) {
  const heart = scene.add.graphics({ x, y });
  const red = heartThirds(bond) * 3;
  HEART.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      if (row[dx] === "#") heart.fillStyle(dx < red ? RED : GREY).fillRect(dx, dy, 1, 1);
    }
  });
  return heart;
}
