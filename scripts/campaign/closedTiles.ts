import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { ROOT } from "./upstream";

/** In tiles. One tile wide and high if not given. */
export interface TileBox {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

const FILE = join(ROOT, "scripts/campaign/closed-tiles.yaml");

/** The tiles of `map` that are open upstream but closed here on purpose. */
export function closedBoxes(map: string): TileBox[] {
  const list = parse(readFileSync(FILE, "utf8")) as Record<string, { boxes: TileBox[] }>;
  return list[map]?.boxes ?? [];
}

export const tilesOf = ({ x, y, width = 1, height = 1 }: TileBox) =>
  Array.from({ length: width * height }, (_, i) => ({
    x: x + (i % width),
    y: y + Math.floor(i / width),
  }));
