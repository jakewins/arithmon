import type { ItemDef } from "../item/item";
import items from "./items.json";

/** The items of the campaign. scripts/generate-items.ts writes them from upstream. */
export const ITEMS = items as Record<string, ItemDef>;
