import { MONSTERS } from "../data/monsters";
import { MAX_TECHNIQUES, type Monster } from "./Monster";

export type PartyOrder = "level" | "hp" | "name" | "id";

const ORDERS: Record<PartyOrder, (a: Monster, b: Monster) => number> = {
  level: (a, b) => a.level - b.level,
  hp: (a, b) => b.currentHp / b.maxHp - a.currentHp / a.maxHp,
  name: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  id: (a, b) => MONSTERS[a.slug].txmnId - MONSTERS[b.slug].txmnId,
};

/** Changes the order as upstream's SORT. Equal monsters keep their order. */
export function sortParty(party: Monster[], order: PartyOrder): void {
  party.sort(ORDERS[order]);
}

/** The first that must forget a technique. */
export function withTooManyTechniques(party: Monster[]): Monster | undefined {
  return party.find((monster) => monster.techniques.length > MAX_TECHNIQUES);
}

/** Upstream lets the last monster that can fight go. The player would then wake up in a hospital. */
export function canRelease(party: Monster[], monster: Monster): boolean {
  return party.some((other) => other !== monster && !other.fainted);
}
