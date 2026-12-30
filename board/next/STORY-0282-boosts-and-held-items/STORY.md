# STORY-0282: boosts-and-held-items

## Description

Upstream's trainers and wild monsters hold items, and the player finds boosts such as `boost_ranged`, `raise_melee` and berries. We have none of these effects.

Covers: mechanic:item-effects
Depends on: STORY-0257, STORY-0267
Touches: src/game/data/items.ts, src/game/combat/machine.ts, src/game/model/Monster.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/item/boost_*.yaml
- db/item/*_berry.yaml
- tuxemon/core/effects (buff, change_stat, switch_type, gain_xp, food_preference)

## Our files

- `src/game/data/items.ts`
- `src/game/combat/machine.ts`
- `src/game/model/Monster.ts`

## What to build

- Effects `change_stat`, `buff`, `switch_type`, `gain_xp` and `food_preference`.
- A monster holds one item, given in the bag, used in battle by its rule.
- EQUIP, UNEQUIP and SWAP ITEM in the party's menu, `baseline/ui/party` B15 to B18. EQUIP must not destroy the old
  item and RELEASE must give the held one back. The picture of the held item stands beside the name in the slot (B15).

## Baselines to capture

- `baseline/item/boost_ranged`
- `baseline/item/wood_berry`

## Out of scope

- Items no campaign map, shop or monster has.

## Acceptance Criteria

- [ ] Deferred from STORY-0257: the inventory shows every item whose effect this story builds as `matches`.
- [ ] Tests for each effect with upstream's numbers.
- [ ] A held item is shown on the monster's page and is kept in the save.
- [ ] Kataro's monster in the dojo uses its wood berry.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
