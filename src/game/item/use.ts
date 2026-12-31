import { isThreat } from "../combat/capture";
import { MONSTERS } from "../data/monsters";
import { TECHNIQUES, techniqueKey } from "../data/techniques";
import type { StatusInstance } from "../data/statuses";
import { evolutionsByItem, pickEvolution } from "../model/evolution";
import { MAX_TECHNIQUES, type Monster } from "../model/Monster";
import { removeItem, type Inventory } from "./inventory";
import type { ItemDef, ItemUse } from "./item";

/** What an item leaves a monster with. */
export interface ItemResult {
  /** False if the item did nothing at all. Upstream then says "It failed!". */
  success: boolean;
  currentHp: number;
  status: StatusInstance | null;
  /** In place of "It failed!". */
  problem?: string;
}

/** Its effect is still to be built, so it must not be used up. */
export function isUnbuilt(item: ItemDef): boolean {
  return item.effects.some((e) => e.type === "unbuilt");
}

/** Whether the item can be used on this monster, wherever the player is. */
export function canUseItem(item: ItemDef, target: Monster, isWildEnemy = false): boolean {
  if (isUnbuilt(item)) return false;
  return item.conditions.every((condition) => {
    switch (condition.type) {
      case "hp": {
        const limit = target.maxHp * condition.ratio;
        if (condition.operator === "<") return target.currentHp < limit;
        if (condition.operator === ">") return target.currentHp > limit;
        return target.currentHp === limit;
      }
      case "fainted":
        return target.fainted;
      case "has_status":
        // Upstream's test is always true, so Restoration can be wasted. See baseline/item/potion B6.
        return true;
      case "wild":
        return isWildEnemy;
      case "not_threat":
        return !isThreat(target);
      case "tags":
        return condition.any.some((tag) => MONSTERS[target.slug].tags.includes(tag));
      case "element":
        return MONSTERS[target.slug].types.some((type) => type === condition.element);
      case "not_known":
        return !target.techniques.some(({ slug }) => slug === techniqueKey(condition.technique));
      case "can_evolve":
        return MONSTERS[target.slug].evolutions.length > 0;
      case "has_path":
        return evolutionsByItem(target, condition.item).length > 0;
      case "facing_sprite":
      case "facing_water":
      case "unbuilt":
        return false;
    }
  });
}

/** Why the player cannot use the item now, or null if they can. The order is upstream's. */
export function itemProblem(item: ItemDef, party: Monster[], place: ItemUse): string | null {
  const isForPlace = item.usableIn.includes(place);
  if (isUnbuilt(item)) {
    return isForPlace ? `${item.name} has no effect yet.` : `${item.name} cannot be used here!`;
  }
  if (!party.some((m) => canUseItem(item, m))) {
    return `${item.name} cannot be used on any of your Tuxemon right now.`;
  }
  return isForPlace ? null : `${item.name} cannot be used here!`;
}

/** Work out what the item does, without a change to the monster. */
export function itemResult(item: ItemDef, target: Monster): ItemResult {
  const result: ItemResult = {
    success: false,
    currentHp: target.currentHp,
    status: target.status,
  };
  for (const effect of item.effects) {
    switch (effect.type) {
      case "heal": {
        if (item.category === "potion" && target.status?.slug === "festering") {
          result.problem = "The healing fails. The wound festers.";
          break;
        }
        const gain =
          effect.unit === "fixed" ? effect.amount : Math.floor(target.maxHp * effect.amount);
        result.currentHp = Math.min(target.maxHp, result.currentHp + gain);
        result.success = true;
        break;
      }
      case "restore":
        result.status = null;
        result.success = true;
        break;
      case "capture":
      case "remove_entity":
      case "fishing":
      case "evolve":
      case "teach":
      case "unbuilt":
        throw new Error(`${item.slug} is not for a monster of the party`);
    }
  }
  return result;
}

export function applyItemResult(target: Monster, result: ItemResult): void {
  target.currentHp = result.currentHp;
  target.status = result.status;
}

export function itemResultText(result: ItemResult): string {
  return result.success ? "It worked!" : (result.problem ?? "It failed!");
}

/** Use an item of the bag outside of battles. Returns what to tell the player, if no question follows on the map. */
export function useItem(item: ItemDef, target: Monster, inventory: Inventory): string | undefined {
  const lesson = item.effects.find((e) => e.type === "teach");
  if (lesson) {
    target.techniques.push(TECHNIQUES[techniqueKey(lesson.technique)]);
    if (target.techniques.length > MAX_TECHNIQUES) {
      target.taughtBy = item.slug;
      return undefined;
    }
    if (item.consumable) removeItem(inventory, item.slug);
    return "It worked!";
  }
  if (item.effects.some((e) => e.type === "evolve")) {
    target.evolving = { species: pickEvolution(target, item.slug), item: item.slug };
    return undefined;
  }
  const result = itemResult(item, target);
  applyItemResult(target, result);
  if (item.consumable) removeItem(inventory, item.slug);
  return itemResultText(result);
}
