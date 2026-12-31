# STORY-0307: surfing

## Description

With the surfboard the player can cross water. The campaign file turns this on and off by changing tiles, sprite, background and wild monsters. Our versions set a flag or are always false.

Covers: mechanic:surfing, action:update_tile_properties, condition:tile_property_updated, condition:char_in
Depends on: STORY-0239, STORY-0240, STORY-0247, STORY-0257, STORY-0400
Touches: src/game/world/collision.ts, src/game/event/actions/updateTileProperties.ts, src/game/scenes/OverworldScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder.yaml (Allow Swim, Choice Surf, Forbid Swim, Not surfable, Surfable, Swim Encounters)
- tuxemon/event/actions/update_tile_properties.py
- tuxemon/event/conditions/char_in.py
- tuxemon/event/conditions/tile_property_updated.py

## Our files

- `src/game/world/collision.ts` (made by STORY-0400, check its name)
- `src/game/event/actions/updateTileProperties.ts`
- `src/game/scenes/OverworldScene.ts`

## What to build

- Water tiles carry `surfable`. `update_tile_properties surfable,1` opens them and `0` shuts them.
- The question at the shore, the swimmer's sprite, and back to the old sprite on land.
- Empty or remove `CUT_OFF_MAPS` in `OverworldScene.ts`, which sends saves on these maps elsewhere. Then `rescueTile` must count
  water as a way: Volcoli's islet in Dryad's Grove, round (6,20), has no exit on foot, so today a save there opens at (18,18).

- In the water of Dryad's Grove two events change the background to and fro, one each frame, here and upstream (journal of STORY-0295).
  So the monsters of the water come half as often, and their battle shows the meadow: ours always, upstream often.
  **Decided by the coordinator: ours always shows the sea there**, by day and by night.
- `spyder_routed` is in `CUT_OFF_MAPS` too. A door in the water puts the player ashore as long as `rescueTile` does not count water.

## Baselines to capture

- `baseline/mechanic/surfing`

## Out of scope

- Climbing and other ways to move.

## Acceptance Criteria

- [ ] Without the board, water cannot be entered anywhere.
- [ ] With it, get in and out of the water west of Paper Town, by day and night, also after a reload in the water.
- [ ] The player can never be left on water without a way out.
- [ ] A battle in the water of Dryad's Grove always shows the sea.
- [ ] A save on each map of `CUT_OFF_MAPS` loads where it was made, for a player who came by the water.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
