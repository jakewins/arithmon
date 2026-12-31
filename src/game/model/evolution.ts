import { MONSTERS, type MonsterEvolution } from "../data/monsters";
import { compareNumbers } from "../event/compare";
import type { GameSession } from "../session";
import type { Monster } from "./Monster";

// When a monster can become another kind. Upstream's tuxemon/monster/evolution.py; baseline/ui/evolution.

/** Look at each monster that won a level, as upstream, and return the first that wants to evolve. */
export function nextToEvolve(session: GameSession): Monster | undefined {
  const { monsters } = session.player;
  for (const monster of monsters.filter((m) => m.hasNewLevel)) {
    monster.hasNewLevel = false;
    const species = evolutionAfterLevelUp(monster, session);
    if (species) monster.evolving = { species };
  }
  return monsters.find((m) => m.evolving);
}

function evolutionAfterLevelUp(monster: Monster, session: GameSession): string | undefined {
  return MONSTERS[monster.slug].evolutions.find((e) => !e.items && holds(e, monster, session))
    ?.species;
}

/** Whether every cause is true. An item is not looked at. */
function holds(evolution: MonsterEvolution, monster: Monster, session: GameSession): boolean {
  const { level, gender, element, inside, technique, bond, stats, variables, party } = evolution;
  const { monsters, gameVariables } = session.player;
  return (
    (level === undefined || monster.level >= level) &&
    (!gender || monster.gender === gender) &&
    (!element || monster.elements.includes(element)) &&
    (inside === undefined || session.inside === inside) &&
    (!technique || monsters.some((m) => m.techniques.some(({ slug }) => slug === technique))) &&
    (!bond || compareNumbers(monster.bond, bond.comparison, bond.value)) &&
    (!stats || compareNumbers(monster[stats.stat], stats.comparison, monster[stats.than])) &&
    (variables ?? []).every(({ key, value }) => gameVariables.get(key) === value) &&
    Object.entries(party ?? {}).every(
      ([slug, count]) => monsters.filter((m) => m.slug === slug).length >= count,
    )
  );
}

export function evolutionsByItem(monster: Monster, item: string): MonsterEvolution[] {
  return MONSTERS[monster.slug].evolutions.filter((e) => e.items?.[item]);
}

/** The kind that the item leads to. If there are several, by their weights. */
export function pickEvolution(monster: Monster, item: string): string {
  const choices = evolutionsByItem(monster, item);
  let left = Math.random() * choices.reduce((sum, e) => sum + e.items![item], 0);
  for (const { species, items } of choices) {
    left -= items![item];
    if (left < 0) return species;
  }
  return choices[choices.length - 1].species;
}
