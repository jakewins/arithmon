# STORY-0240: day-and-night

## Description

Upstream follows the clock: a tint at night (20:00 to 3:59; dusk has none), night versions of battle backgrounds, and other wild monsters by day and night. The events for it are in `spyder.yaml` and on the maps. Our `time_is` knows only `stage_of_day,equals`, `check_world` ignores the value it gets, and random battles take their background from the map entry.

Covers: mechanic:day-night, condition:time_is, condition:check_world, condition:environment_is, condition:location_inside, condition:location_type, action:set_layer, action:set_environment, action:update_time
Depends on: STORY-0239
Touches: src/game/session.ts, src/game/event/actions/randomEncounter.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml (layer events)
- tuxemon/event/conditions/time_is.py
- tuxemon/event/conditions/check_world.py
- tuxemon/time_handler.py
- db/environment

## Our files

- `src/game/session.ts`
- `src/game/event/actions/randomEncounter.ts`

## What to build

- The campaign file is loaded since STORY-0239, but `WAITING_EVENTS` in `src/game/event/campaignEvents.ts` holds back this story's events. Take its lines out.
- `time_is daytime,equals,true` and every field and operator the campaign uses.
- `check_world layer,0:0:128:128` compares the tint. Without a value upstream's condition is always true. Its own text says it should ask if there is no tint.
- `random_encounter` and trainer battles use the background `set_environment` set.

## Baselines to capture

- `baseline/mechanic/day-and-night`
- `baseline/ui/battle-backgrounds`

## Out of scope

- Weather. Upstream's campaign events set none.

## Acceptance Criteria

- [x] With the clock set to noon, dusk and midnight, Route 1 has upstream's tint, and a battle there has upstream's background.
- [x] Indoor maps and clinics are not tinted. Walking out at night tints at once.
- [x] A flashback's own colour wins while it runs and the night tint returns after it. Upstream does so for the package in the rival's house, but loses the colour in others (B9 to B11 of `baseline/mechanic/day-and-night`).
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
