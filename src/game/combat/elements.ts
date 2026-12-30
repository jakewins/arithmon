import { ELEMENTS, type ElementSlug } from "../data/elements";
import { MONSTERS } from "../data/monsters";
import { TECHNIQUES } from "../data/techniques";

/**
 * The product over all pairs of a type of the attack and a type of the defender.
 *
 * Mirrors upstream `tuxemon/combat/ElementTypesHandler`.
 */
export function effectivenessMultiplier(
  attackTypes: readonly ElementSlug[],
  defenderTypes: readonly ElementSlug[],
): number {
  let multiplier = 1;
  for (const attack of attackTypes) {
    for (const defender of defenderTypes) multiplier *= ELEMENTS[attack].against[defender];
  }
  // From upstream's config_combat.yaml: multiplier_range.
  return Math.min(4, Math.max(0.25, multiplier));
}

/**
 * Fail-fast validation: every monster's `types` and every technique's
 * types must reference a known element. Run at module load.
 */
function validateElementReferences(): void {
  for (const monster of Object.values(MONSTERS)) {
    for (const type of monster.types) {
      if (!(type in ELEMENTS)) {
        throw new Error(`Monster ${monster.slug} references unknown element: ${type}`);
      }
    }
  }
  for (const technique of Object.values(TECHNIQUES)) {
    for (const type of technique.types) {
      if (!(type in ELEMENTS)) {
        throw new Error(`Technique ${technique.slug} references unknown element: ${type}`);
      }
    }
  }
}

validateElementReferences();
