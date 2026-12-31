import type { Monster } from "./Monster";

/** The box for monsters that find the party full. Players see it as SHELTER. */
export const SHELTER = "Kennel";
export const KENNEL_LIMIT = 30;

/** A box for monsters at the PC. */
export interface Kennel {
  monsters: Monster[];
  /** The PC does not list a box that is not visible. */
  visible: boolean;
  /** How many monsters fit, if not `KENNEL_LIMIT`. */
  limit?: number;
  /** Only in the daycare: how far the player walked with a pair in it. */
  pairTiles?: number;
}

/** By name, in the order in which they were made. */
export type Kennels = Record<string, Kennel>;

export function kennelLimit(kennel: Kennel): number {
  return kennel.limit ?? KENNEL_LIMIT;
}

export function isKennelFull(kennel: Kennel): boolean {
  return kennel.monsters.length >= kennelLimit(kennel);
}

/** Names of the boxes that the PC lists. */
export function visibleKennels(kennels: Kennels): string[] {
  return Object.keys(kennels).filter((name) => kennels[name].visible);
}

/** A box that is there already stays as it is. */
export function createKennel(kennels: Kennels, name: string, visible = true, limit?: number): void {
  kennels[name] ??= { monsters: [], visible, limit };
}

/** Put a monster in the shelter. A full shelter gets another name first, so there is always room. */
export function storeMonster(kennels: Kennels, monster: Monster): void {
  createKennel(kennels, SHELTER);
  if (isKennelFull(kennels[SHELTER])) {
    let number = 1;
    while (kennels[`${SHELTER}_${number}`]) number++;
    kennels[`${SHELTER}_${number}`] = kennels[SHELTER];
    delete kennels[SHELTER];
    createKennel(kennels, SHELTER);
  }
  kennels[SHELTER].monsters.push(monster);
}
