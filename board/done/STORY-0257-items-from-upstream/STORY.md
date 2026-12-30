# STORY-0257: items-from-upstream

## Description

The campaign uses 73 items. We have 14, and eight of those do something else or cost another price: our potion heals 20 where upstream's heals 50, and revive costs 100 instead of 1500. Generate item data from upstream and make healing, reviving and catching work.

Covers: items:\*, mechanic:item-effects, screen:bag, action:add_item, condition:has_item
Depends on: none
Touches: src/game/data/items.ts, src/game/item/item.ts, src/game/scenes/BagScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/item
- tuxemon/core/effects
- tuxemon/states/item_menu.py

## Our files

- `src/game/data/items.ts`
- `src/game/item/item.ts`
- `src/game/scenes/BagScene.ts`

## What to build

- A script that writes the item records: name, picture, price, where it can be used, effects with their numbers, conditions.
- Effects `heal`, `restore`, `capture` with the special balls (candy, noble, lavish, grand, majestic, diurnal, nocturnal), and curing statuses.
- The bag sorts items as upstream does. Items whose effect another story builds say they have no effect yet.
- `add_item x,-1` takes one away and `add_item x,1,npc` gives it to a character.

## Baselines to capture

- `baseline/item/potion`
- `baseline/item/revive`
- `baseline/item/tuxeball`
- `baseline/ui/bag`

## Out of scope

- Morphs (0258), technique machines (0259), boosts and held items (0282), tools and fishing (0279).

## Acceptance Criteria

- [x] The inventory shows every campaign item as `matches`, except those that differ only because their effect belongs to STORY-0258, 0259, 0279 or 0282. (Reworded by the coordinator.)
- [x] Tests cover each healing and catching item with upstream's numbers.
- [x] An item that cannot help is refused and not used up, except where upstream lets it be wasted, as with Restoration. (Reworded by the coordinator.)
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Coordinator notes

- A catch gives XP on purpose (8bf06e0). Keep it as a deliberate difference.
- Reviewer: confirm in the running upstream game that Revive is sold for 100 and bought back for 750. If upstream does not allow it, bounce the story, since players could then make endless money here.
