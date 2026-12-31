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

## Decisions needed from the coordinator

From the baselines.

1. **The background flickers between grass and sea on nine maps** (B12), and there the wild monsters come half as often. Recommendation: the sea stays for as long as the player swims, on every map, as Paper Town's events do it. Then the monsters come once in 30 steps by day everywhere; upstream has about once in 60 on those nine. Say if the lower number should stay there.
2. **By night a monster comes every 9 steps, at levels 25 to 29** (B10), by day every 30. This can't be avoided in the water. Recommendation: keep, battles match upstream.
3. **The question also comes beside bridges and walls, where no step in is possible** (B8). A child answers YES and nothing happens. Recommendation: ask only where a step into the water is possible.
4. **After YES the player must still press the arrow key** (B3). Recommendation: keep.
5. **The board opens Route C, Candy Town and Candy Port from Paper Town** (B17), past the tunnel. Recommendation: keep upstream's order, but as long as STORY-0303, STORY-0304 and STORY-0308 aren't built, those doors must stay shut in the water, with the usual text.

What a builder should know: `swimming` stays `yes` on land after a YES without a swim, also on other maps (B6), and it is saved; the tiles are not, so after a load and on each new map the water must be opened from the variable (B13, B14). `src/game/event/conditions/charIn.ts` is a stub that is always false. Our `collision.ts` already knows the water tiles. A step onto land shuts the water at once, so `rescueTile` must not count water as a way when the player has no board. Rolls are 16 a step, as in the caves (`baseline/mechanic/random-encounters` B10).

## Acceptance Criteria

- [ ] Without the board, water cannot be entered anywhere.
- [ ] With it, get in and out of the water west of Paper Town, by day and night, also after a reload in the water.
- [ ] The player can never be left on water without a way out.
- [ ] A battle in the water of Dryad's Grove always shows the sea.
- [ ] A save on each map of `CUT_OFF_MAPS` loads where it was made, for a player who came by the water.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
