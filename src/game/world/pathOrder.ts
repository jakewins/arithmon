import type { Tile } from "./collision";

/**
 * Upstream often has a choice of paths of the same length. Which one it takes comes from Python's
 * set and heap, so these do the same as Python 3.13. Scenes then walk as they do there.
 */

const BITS_64 = (1n << 64n) - 1n;
const PRIME_1 = 11400714785074694791n;
const PRIME_2 = 14029467366897019727n;
const PRIME_5 = 2870177450012600261n;

/** Python's hash of the tuple (x, y). */
function tupleHash({ x, y }: Tile): bigint {
  let hash = PRIME_5;
  for (const n of [x, y]) {
    hash = (hash + BigInt(n) * PRIME_2) & BITS_64;
    hash = ((hash << 31n) | (hash >> 33n)) & BITS_64;
    hash = (hash * PRIME_1) & BITS_64;
  }
  return (hash + (2n ^ PRIME_5 ^ 3527539n)) & BITS_64;
}

const hashes = new Map<string, bigint>();

function cachedHash(tile: Tile): bigint {
  const key = `${tile.x},${tile.y}`;
  const hash = hashes.get(key) ?? tupleHash(tile);
  hashes.set(key, hash);
  return hash;
}

/** The order in which a Python set of up to 4 tiles lists them, if they were added in this order. */
export function setOrder<T extends { tile: Tile }>(entries: T[]): T[] {
  const slots: (T | undefined)[] = Array(8).fill(undefined);
  for (const entry of entries) {
    let perturb = cachedHash(entry.tile);
    let slot = Number(perturb & 7n);
    while (slots[slot]) {
      perturb >>= 5n;
      slot = Number((BigInt(slot) * 5n + 1n + perturb) & 7n);
    }
    slots[slot] = entry;
  }
  return slots.filter((entry) => entry !== undefined);
}

/** Python's heapq. */
export class Heap<T> {
  private items: T[] = [];

  constructor(private isLess: (a: T, b: T) => boolean) {}

  push(item: T): void {
    this.items.push(item);
    this.moveUp(this.items.length - 1);
  }

  pop(): T | undefined {
    const { items } = this;
    const last = items.pop();
    if (last === undefined || items.length === 0) return last;
    const first = items[0];
    // As Python: the hole goes down to a leaf, and the last item goes up from there.
    let hole = 0;
    for (let child = 1; child < items.length; child = 2 * hole + 1) {
      if (child + 1 < items.length && !this.isLess(items[child], items[child + 1])) child++;
      items[hole] = items[child];
      hole = child;
    }
    items[hole] = last;
    this.moveUp(hole);
    return first;
  }

  private moveUp(from: number): void {
    const { items } = this;
    const item = items[from];
    let at = from;
    while (at > 0) {
      const parent = (at - 1) >> 1;
      if (!this.isLess(item, items[parent])) break;
      items[at] = items[parent];
      at = parent;
    }
    items[at] = item;
  }
}
