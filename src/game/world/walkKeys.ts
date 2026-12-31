import type { Direction } from "../event/types";
import { DIRECTIONS } from "./collision";

const KEYS = [...DIRECTIONS, "shift"] as const;

type Keys = Record<(typeof KEYS)[number], { isDown: boolean; isUp: boolean }>;

/** The keys that walk the player on one map. */
export class WalkKeys {
  /** Down, but they do nothing until the next press. */
  private spent: Direction[] = [];

  /**
   * Phaser makes new keys on each map, and takes them for up. `before` has those of the map on the other
   * side of a door: a key that is still down there stays down.
   */
  constructor(
    private keys: Keys,
    before?: WalkKeys,
  ) {
    if (!before) return;
    this.spent = before.spent;
    for (const key of KEYS) {
      if (before.keys[key].isDown) Object.assign(keys[key], { isDown: true, isUp: false });
    }
  }

  get isRunning(): boolean {
    return this.keys.shift.isDown;
  }

  /** Call once in each frame. */
  readArrows(): Direction[] {
    this.spent = this.spent.filter((dir) => this.keys[dir].isDown);
    return DIRECTIONS.filter((dir) => this.keys[dir].isDown && !this.spent.includes(dir));
  }

  /** Take all keys for up until the next press. */
  release(): void {
    for (const key of KEYS) Object.assign(this.keys[key], { isDown: false, isUp: true });
  }

  /** Those of these arrow keys that are down do nothing more until the next press. */
  spend(directions: Direction[]): void {
    this.spent = [...this.spent, ...directions.filter((dir) => this.keys[dir].isDown)];
  }
}
