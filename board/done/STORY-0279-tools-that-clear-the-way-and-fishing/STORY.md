# STORY-0279: tools-that-clear-the-way-and-fishing

## Description

The sledgehammer breaks the boulder on Route 3 and another tool, the hatchet, removes the log on Route 6. Upstream never gives the player a hatchet (`baseline/item/sledgehammer`, faults). Screens and monsters that block a tile are taken away with `remove_collision`. Wanda's fishing rod catches monsters in water.

Covers: action:remove_collision, action:play_tile_animation
Depends on: STORY-0257, STORY-0273, STORY-0400
Touches: src/game/scenes/BagScene.ts, src/game/data/items.ts, src/game/world/collision.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/remove_collision.py
- tuxemon/event/actions/play_tile_animation.py
- tuxemon/core/effects (remove_entity, fishing)
- mods/fishing.yaml
- db/item/sledgehammer.yaml
- db/item/fishing_rod.yaml

## Our files

- `src/game/scenes/BagScene.ts`
- `src/game/data/items.ts`
- `src/game/world/collision.ts` (made by STORY-0400, check its name)

## What to build

- `remove_entity` sets the variable the map checks (`spyder_boulder:remove_entity`), so the obstacle stays gone.
- The two monsters go away for good after any end of the battle, the two screens open by a variable or an item (`baseline/mechanic/obstacles`).
- `remove_collision label` opens tiles whose region has that `key`.
- Fishing by upstream's table and conditions, with a short line of text during the wait (see below).

## Baselines to capture

- `baseline/item/sledgehammer`
- `baseline/item/fishing_rod`
- `baseline/mechanic/obstacles`

## Out of scope

- Placing the obstacles on their maps.

## Acceptance Criteria

- [x] Deferred from STORY-0257: the inventory shows every item whose effect this story builds as `matches`.
- [x] Break a boulder, leave, come back, reload: it is still gone.
- [x] Tools are refused where upstream refuses them.
- [x] Fishing works facing water and nowhere else.
- [x] While fishing a short line of text shows for the 4.5 seconds, and no key does anything.
- [x] Drokoro and Volcoli are gone for good after a win, a loss, a catch and running away.
- [x] In Dragon's Cave and Dryad's Grove the tiles of Drokoro and Volcoli open once they are gone, and the way behind Drokoro too. This holds after save and
      load, and `qa/walkability.ts` finds no differences, open and closed.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

- **The log on Route 6 stays, and the player gets no hatchet**, as upstream. Another door to Candy Town is open without it.
- **Fishing shows a short line of text during the 4.5 seconds.** This differs from upstream on purpose: upstream shows nothing, which looks like
  a hang. Chances and time are upstream's, and keys do nothing then. (`baseline/item/fishing_rod`, B2)
- **Drokoro and Volcoli stay gone after any end of the battle**, as upstream and as decided in STORY-0273.
