# STORY-0264: all-shops

## Description

The campaign has eight shops in event data and we have two of them. The pet shop in Flower City sells monsters, which our shop screen cannot. Stock limits do not exist.

Covers: shops:*, screen:shop, action:open_shop, action:set_economy
Depends on: STORY-0257
Touches: src/game/data/shops.ts, src/game/scenes/ShopScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/economy/spyder_scoops.yaml
- tuxemon/event/actions/open_shop.py
- tuxemon/event/actions/set_economy.py
- tuxemon/states/shop_item.py
- tuxemon/states/shop_monster.py

## Our files

- `src/game/data/shops.ts`
- `src/game/scenes/ShopScene.ts`

## What to build

- A script that writes the shop data, with items, monsters, prices and stock.
- It also replaces `spyder_leather_scoop`, which STORY-0274 wrote into `shops.ts` by hand (`baseline/map/spyder_leather_scoop` B5).
- Buying monsters: into the party, or into storage when it is full.
- Modes `both_item` and `buy_monster`, and any other the campaign uses.

## Baselines to capture

- `baseline/ui/shop`
- `baseline/ui/monster-shop`

## Out of scope

- The maps the shops are on.

## Acceptance Criteria

- [x] The inventory shows all shops as `matches`.
- [x] Stock runs down and is kept in the save. As upstream, it never fills up by itself: the shop has one more only when the player sells the item back.
- [x] No text overlaps or leaves the panel. Today "Sold Revive for 750G!" runs into "ESC: Close", and the sell list runs off the screen after ten kinds of items.
- [x] Items upstream marks as not for resale cannot be sold.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
