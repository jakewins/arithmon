# STORY-0237: run-events-like-upstream

## Description

Our event engine stops looking at every event while one blocks, and an event cannot fire again until its conditions have been false. Upstream checks all events every frame and runs them side by side, and only refuses to start one that is still running. An action or condition we have not registered throws. Later maps rely on all of this.

Covers: mechanic:event-loop, mechanic:init-events, action:load_yaml, action:remove_noc, condition:battle_outcome, condition:battle_outcome_count
Depends on: none
Touches: src/game/event/engine.ts, src/game/event/loader.ts, src/game/event/registry.ts, src/game/session.ts, src/game/save.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/eventengine.py
- tuxemon/map/loader.py
- tuxemon/event/actions/load_yaml.py
- tuxemon/event/conditions/battle_outcome.py
- tuxemon/event/conditions/battle_outcome_count.py

## Our files

- `src/game/event/engine.ts`
- `src/game/event/loader.ts`
- `src/game/event/registry.ts`
- `src/game/session.ts`
- `src/game/save.ts`

## What to build

- Run events side by side and re-check conditions each frame, as `eventengine.py` does. Look up there what happens to a running event when its map unloads.
- Run events of type `init` once on entry (`spyder_timber_walledgarden1` has one).
- `load_yaml` adds the file's events every time the map is entered, not once per session.
- Keep a list of battle results. `battle_outcome` is true if that result ever happened. `battle_outcome_count` compares the number of times. Update the save format and read old saves.
- An unknown action or condition logs an error with the map and event name and skips, so one gap does not break a whole map. A test lists every unknown name in our events files.
- Read `talk` from `behav` and from embedded `behav1` properties alike.

## Baselines to capture

- `baseline/mechanic/event-order`
- `baseline/mechanic/battle-results`

## Out of scope

- The actions that are missing or wrong, each has its own story.

## Acceptance Criteria

- [x] Tests: two events with true conditions on one frame both start; an event whose conditions stay true starts again after it ends; a running event is not started twice.
- [x] Entering, leaving and re-entering `spyder_healing_center` gives the nurse and billing events both times.
- [x] Losing to a trainer after beating them keeps them beaten.
- [ ] The intro, first monster and Paper Town scripts in `qa/` still pass.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Deferred by the coordinator

- Baseline event-order B7 (a key press cancels an event's walk) goes to STORY-0406, because STORY-0400 is rewriting movement.
