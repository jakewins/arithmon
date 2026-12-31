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

- Leave and collect monsters, with growth and price.

## Baselines to capture

- `baseline/ui/daycare`

## Out of scope

- The newborn: built later, in STORY-0419.

## Decisions

Decided by the coordinator, from the baseline (`baseline/ui/daycare`). Nobody's monster can be lost or held back.

1. **The newborn** (B12 to B17) is left out of this first version, with nothing about it on the screen. STORY-0419 has built it since. Two monsters of opposite gender train like any other two.
2. **The screen opens whenever somebody is in Granny's care** (B8, B9), also for a party of one. The last monster that can fight can't be left; she then says her line about the "only tuxemon".
3. **The training works, by the rule in upstream's own code** (B11): 0.25 EXP a step for each monster, two steps to a tile, 1 money for each EXP, only while there is money. The parts of an EXP are counted together. A Rockat of level 20 then needs about 2,500 tiles for one level, for 1,261 money.
4. **The fee is paid while walking**, as in the code.
5. **Back always works**, also in the list of monsters (B5). A `basic` monster (B6) gets a short line that it is still too young, in our own words.
6. **Words**: the screen says "Tuxemon in Daycare" and "Training", and shows a first grader only what they need, not twenty lines of numbers.

What a builder should know: `introducedaycare:yes` must be set first, by one talk. The monsters inside and the parts of an EXP go into the save. An older save has none of it.

## Acceptance Criteria

- [x] Leave a monster, walk, collect it: level and price match upstream's rule.
- [x] Monsters in the daycare are kept in the save.
- [x] With one monster in the party and one or two in care, they can be collected. The party can't be emptied.
- [x] What doesn't fit into the party goes into the box, and the screen says so.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/screens.ts daycare` reports no fault, and someone looked at its pictures. A new screen is added to it.
