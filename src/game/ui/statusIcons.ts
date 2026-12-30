import type { Scene } from "phaser";
import { STATUSES } from "../data/statuses";

// Drawn by us: upstream names no source for its pictures of the statuses.

const GOOD = 0x2f8a3a;
const BAD = 0xb03048;

/** 7x7 points, by row. */
const PICTURES: Record<string, string> = {
  blinded: "....... .#####. #..#..# #.###.# #..#..# .#####. .......", // An eye
  burn: "...#... ..##... ..###.. .#####. .##.##. .#...#. ..###..", // A flame
  chargedup: "...##.. ..##... .#####. ...##.. ..##... .##.... .#.....", // Lightning
  charging: "....... #####.. #...##. ###.##. #...##. #####.. .......", // Half a battery
  charmed: "....... .##.##. ####### ####### .#####. ..###.. ...#...", // A heart
  confused: ".####.. #....#. .....#. ...##.. ...#... ....... ...#...", // A question mark
  diehard: "..###.. ..###.. ####### ####### ..###.. ..###.. .......", // A cross for health
  elementalshield: "####### #..#..# #..#..# ####### #..#..# .#.#.#. ..###..", // A shield
  enraged: "#.....# .#...#. ..#.#.. ....... .##.##. ....... .#####.", // Angry eyebrows
  exhausted: "....... ....### #####.# #...... #...... ####### .......", // An empty bed
  feedback: "..#.... .#..... ####### .#...#. ..#..#. .....#. ..####.", // An arrow back
  festering: "..#.#.. .#####. ##...## .#...#. ##...## .#####. ..#.#..", // A wound
  flinching: "...#... ...#... ...#... ...#... ...#... ....... ...#...", // An exclamation mark
  focused: "..###.. .#...#. #..#..# #.###.# #..#..# .#...#. ..###..", // A target
  grabbed: ".#.#.#. .#.#.#. .#.#.#. ####### .###### .#####. ..###..", // A hand
  hardshell: "....... ..###.. .#.#.#. ####### #.#.#.# ####### .......", // A shell
  harpooned: "...#... ..###.. .#.#.#. ...#... ...#... ...#... ..###..", // A harpoon
  lifeleech: "...#... ..###.. ..###.. .#####. .###.#. .#####. ..###..", // A drop
  lockdown: "..###.. .#...#. .#...#. ####### ###.### ###.### #######", // A lock
  noddingoff: "####... ..#.... .#..... ####### ....##. ...#... ...####", // Z z
  poison: ".#####. ####### #.#.#.# ####### .##.##. ..###.. ..#.#..", // A skull
  prickly: "...#... .#.#.#. ..###.. ####### ..###.. .#.#.#. ...#...", // Spikes
  recover: "....... ...#... ...#... .#####. ...#... ...#... .......", // A plus
  retaliate: "#.....# .#...#. ..#.#.. ...#... ..#.#.. ##...## ##...##", // Crossed swords
  revenge: "...#... ...#... ...#... ...#... .#####. ...#... ...#...", // A sword
  slow: "....... ..###.. .#...#. .#.##.# .#....# ####### .......", // A snail
  sniping: "...#... ..###.. ...#... ###.### ...#... ..###.. ...#...", // A sight
  softened: "####### #.#...# ##....# .#.#.#. .##..#. ..#.#.. ...#...", // A broken shield
  stuck: "#.#.#.# .#.#.#. #.#.#.# .#.#.#. #.#.#.# .#.#.#. #.#.#.#", // A net
  wild: "#..#..# #..#..# #..#..# #..#..# .#..#.. .#..#.. .......", // Claw marks
};

/** 9x9, from the top left. */
export function addStatusIcon(scene: Scene, x: number, y: number, slug: string) {
  const color = STATUSES[slug].category === "positive" ? GOOD : BAD;
  const icon = scene.add.graphics({ x, y }).fillStyle(color).fillRect(0, 0, 9, 9);
  icon.fillStyle(0xffffff);
  const rows = PICTURES[slug].match(/.{7} ?/g)!;
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < 7; dx++) if (row[dx] === "#") icon.fillRect(dx + 1, dy + 1, 1, 1);
  });
  return icon;
}
