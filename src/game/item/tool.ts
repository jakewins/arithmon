import type { ActionDef } from "../event/types";
import type { ItemDef } from "./item";

/** What is on the tile in front of the player. */
export interface FacingTile {
  /** The character there. An obstacle such as a boulder is one too. */
  character?: { slug: string; spritesheet?: string };
  isWater: boolean;
}

/** An item that works on the tile in front of the player, not on a monster. */
export function isTool({ effects }: ItemDef): boolean {
  return effects.some(({ type }) => type === "remove_entity" || type === "fishing");
}

/** Why the tool does not work here, or null if it does. */
export function toolProblem(item: ItemDef, facing: FacingTile): string | null {
  const works = item.conditions.every((condition) => {
    switch (condition.type) {
      case "facing_sprite":
        return facing.character?.spritesheet === condition.sprite;
      case "facing_water":
        return facing.isWater;
      default:
        return false;
    }
  });
  return works ? null : `${item.name} cannot be used here!`;
}

/** What happens on the map when the player uses the tool. */
export function toolActions(item: ItemDef, { character }: FacingTile): ActionDef[] {
  return item.effects.flatMap((effect): ActionDef[] => {
    switch (effect.type) {
      case "remove_entity":
        if (!character) return [];
        // The map does not create a character again whose variable says this.
        return [
          { type: "remove_npc", args: [character.slug] },
          { type: "set_variable", args: [`${character.slug}:remove_entity`] },
          { type: "translated_dialog", args: [effect.doneText] },
        ];
      case "fishing":
        return [{ type: "fish", args: [item.slug] }];
      default:
        return [];
    }
  });
}
