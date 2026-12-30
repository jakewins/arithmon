import { MONSTERS, type MonsterDef } from "../data/monsters";
import { getStatus, type MonsterRegistry } from "./monsterRegistry";

export const PAGE_SIZE = 20;

/** The monsters of our game by number. Upstream has 393. We have those of the campaign, so numbers are missing. */
const BY_NUMBER = new Map(
  Object.values(MONSTERS)
    .filter(({ txmnId }) => txmnId > 0)
    .map((def) => [def.txmnId, def]),
);

const LAST_NUMBER = Math.max(...BY_NUMBER.keys());
export const PAGE_COUNT = Math.ceil(LAST_NUMBER / PAGE_SIZE);

export interface PageRow {
  number: number;
  /** Only if the player has seen or caught it. */
  monster?: MonsterDef;
  isCaught: boolean;
}

export function pageNumbers(page: number): { first: number; last: number } {
  const first = page * PAGE_SIZE + 1;
  return { first, last: Math.min(first + PAGE_SIZE - 1, LAST_NUMBER) };
}

/** Numbers that our game does not have look like monsters that nobody has seen. */
export function pageRows(registry: MonsterRegistry, page: number): PageRow[] {
  const { first, last } = pageNumbers(page);
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const def = BY_NUMBER.get(first + i);
    const status = def ? getStatus(registry, def.slug) : "unknown";
    return {
      number: first + i,
      monster: status === "unknown" ? undefined : def,
      isCaught: status === "caught",
    };
  });
}

/** Every monster that the player has seen or caught, by number. */
export function knownMonsters(registry: MonsterRegistry): { slug: string; isCaught: boolean }[] {
  return [...BY_NUMBER.values()]
    .sort((a, b) => a.txmnId - b.txmnId)
    .map(({ slug }) => ({ slug, status: getStatus(registry, slug) }))
    .filter(({ status }) => status !== "unknown")
    .map(({ slug, status }) => ({ slug, isCaught: status === "caught" }));
}

/** `seen` leaves out the caught ones, as upstream. */
export function countKnown(registry: MonsterRegistry) {
  const known = knownMonsters(registry);
  const caught = known.filter(({ isCaught }) => isCaught).length;
  return { seen: known.length - caught, caught, all: BY_NUMBER.size };
}
