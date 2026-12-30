# STORY-0245: characters-that-move

## Description

Mom paces downstairs, Bjorn wanders on Route 1 and then starts to run, monsters roam Flower City and Scoop HQ. Ours stand still: `create_npc` drops its `wander` argument, `char_wander` only logs, and `char_run` and `char_move` do not exist.

Covers: mechanic:npc-wander, action:create_npc, action:char_wander, action:char_run, action:char_move, action:char_stop, action:char_position, action:pathfind, action:pathfind_to_char, action:char_face, action:remove_npc, condition:char_exists, condition:char_facing, condition:char_facing_char, condition:char_facing_tile, condition:char_at, condition:char_moved, condition:button_pressed, action:lock_controls, action:unlock_controls
Depends on: STORY-0400
Touches: src/game/event/actions/createNpc.ts, src/game/event/actions/stubs.ts, src/game/scenes/OverworldScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/char_wander.py
- tuxemon/event/actions/create_npc.py
- tuxemon/event/actions/char_run.py
- tuxemon/event/actions/char_move.py
- tuxemon/event/actions/pathfind.py

## Our files

- `src/game/event/actions/createNpc.ts`
- `src/game/event/actions/stubs.ts`
- `src/game/scenes/OverworldScene.ts`

## What to build

- Wander inside the box the event gives (`spyder_papertown_mom,,1,2,7,5`), at upstream's pace, by the walking rules.
- A character stops to talk and during cutscenes, and never blocks a door for good.
- `char_run` sets the running speed until the character stops.
- Check the other movement and facing names in this story against upstream's code and note the result in `engine-audit.yaml`.

## Baselines to capture

- `baseline/mechanic/wandering`
- `baseline/npc/spyder_papertown_mom`

## Out of scope

- Which characters wander on a later map. Those stories check that.

## Acceptance Criteria

- [x] Mom paces inside upstream's box and never onto furniture. Talking to her stops her and turns her to the player.
- [x] Two characters never share a tile, and none enters the player's tile.
- [x] A path that is blocked by the player waits or goes round, as upstream does, and the event does not hang.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
