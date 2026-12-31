# STORY-0299: daycare

## Description

Paper Town's daycare opens after Timber Town was seen. It keeps monsters while the player walks. Ours only logs a warning.

Covers: screen:daycare, action:daycare
Depends on: STORY-0248, STORY-0255, STORY-0297
Touches: src/game/scenes/DaycareScene.ts, src/game/session.ts, src/game/save.ts, src/game/event/actions/stubs.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_daycare.tmx
- tuxemon/event/actions/daycare.py
- tuxemon/states/daycare.py

## Our files

- `src/game/scenes/DaycareScene.ts` (new)
- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/event/actions/stubs.ts`

## What to build

- Leave and collect monsters, with growth, price and eggs if upstream has them.

## Baselines to capture

- `baseline/ui/daycare`

## Out of scope

- Breeding beyond what upstream does.

## Acceptance Criteria

- [ ] Leave a monster, walk, collect it: level and price match upstream's rule.
- [ ] Monsters in the daycare are kept in the save.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/screens.ts <screen>` reports no fault on the screens of this story, and someone looked at its pictures. A new screen is added to it.
