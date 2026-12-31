# STORY-0282: boosts-and-held-items

## Description

The player finds Boost Ranged, Raise Melee, a Metal Berry and three kinds of tea. We have none of these effects.

Nobody in the campaign holds an item, so holding is not part of this story any more (coordinator's decision, 2026-12-31; the search is in the journal).

Covers: mechanic:item-effects
Depends on: STORY-0257, STORY-0267
Touches: src/game/data/items.ts, src/game/combat/machine.ts, src/game/model/Monster.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/item/boost\_\*.yaml
- db/item/\*\_berry.yaml
- tuxemon/core/effects (buff, change_stat, switch_type, gain_xp, food_preference)

## Our files

- `src/game/data/items.ts`
- `src/game/combat/machine.ts`
- `src/game/model/Monster.ts`

## What to build

- Effects `change_stat`, `buff`, `switch_type` and `gain_xp`, each as the running upstream game does it, but for the two decisions below.
- ~~`food_preference`~~: only food has it, and the campaign has no food.
- ~~A monster holds one item; EQUIP, UNEQUIP and SWAP ITEM; immunities by items~~: see above.

- By decision (coordinator, 2026-12-31) two things differ from upstream: Boost Ranged gives its 20% until the battle ends, and Raise Melee stays
  after an evolution.

## Baselines to capture

- `baseline/item/boost_ranged`
- `baseline/item/wood_berry`
- `baseline/item/raise_melee`
- `baseline/item/tea`

## Out of scope

- Items no campaign map, shop or monster has.

## Acceptance Criteria

- [x] Deferred from STORY-0257: the inventory shows every item whose effect this story builds as `matches`.
- [x] Tests for each effect with upstream's numbers.
- ~~A held item is shown on the monster's page and is kept in the save.~~
- [x] A raised stat is kept in the save.
- [x] Kataro keeps his Wood Berry, as upstream: its trainers use only potions (`baseline/item/wood_berry` B9).
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
