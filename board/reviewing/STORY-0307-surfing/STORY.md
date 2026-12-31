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

## Decisions

Decided by the coordinator, from the baselines.

1. **The picture and the rate** (B12): a battle that starts in the water always shows the sea. How often monsters come stays as upstream's player meets it, also on the nine maps where the backgrounds flicker: the environments change as upstream's do, and the picture is chosen by whether the player swims. No fight more than in the original.
2. **Night monsters** (B10) stay as upstream has them.
3. **The question at the shore** (B8) comes only where a step into the water is possible. This differs from upstream on purpose.
4. **After YES the player still presses the arrow key** (B3).
5. **Route C stays open by water** (B17), but every door in the water to a map that isn't built and checked yet (STORY-0303, STORY-0304, STORY-0308) stays shut until then. The builder lists these doors in this story, so that the later stories open them.

STORY-0295 and STORY-0297 left notes for this story in theirs: saves on Route D, and `CUT_OFF_MAPS` with the two garden maps.

What a builder should know: `swimming` stays `yes` on land after a YES without a swim, also on other maps (B6), and it is saved; the tiles are not, so after a load and on each new map the water must be opened from the variable (B13, B14). `src/game/event/conditions/charIn.ts` is a stub that is always false. Our `collision.ts` already knows the water tiles. A step onto land shuts the water at once, so `rescueTile` counts water as a way only with the board in the bag. Rolls are 16 a step, as in the caves (`baseline/mechanic/random-encounters` B10).

## Doors that are shut in the water

`SHUT_BY_WATER` in `src/game/world/water.ts` names the maps. A door on a water tile that leads to one of them shows "This way is not open yet." and the player goes one step back. The story named here takes its map out of the list; its own story has the same note.

| Leads to       | From (tiles)                                                                                                                        | Opened by  |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `routec`       | Paper Town (0,14-17), Route 1 (0,6-7), Dryad's Grove (3,39) (7,39) (11,39) (15,39), Candy Town (39,28-35), Candy Port (39,10-17) | STORY-0308 |
| `candy_town`   | Route 6 (33,19) (34,19), Route C (0,8-15)                                                                                             | STORY-0303 |
| `candy_port`   | Route C (0,30-37), Diamond Hill (19,53-57)                                                                                            | STORY-0304 |
| `diamond_hill` | Candy Port (0,13-17)                                                                                                                | STORY-0304 |
| `routee`       | Timber Town (33,39) (34,39), the tunnel (19,3) (19,4)                                                                                | STORY-0313 |

Route E isn't named in the decision, but only the water leads there and it isn't built. The doors in the water between the tunnel and Route 6 are open: both maps can be reached on foot.

## Acceptance Criteria

- [x] Without the board, water cannot be entered anywhere.
- [x] With it, get in and out of the water west of Paper Town, by day and night, also after a reload in the water.
- [x] The player can never be left on water without a way out.
- [x] A battle in the water of Dryad's Grove always shows the sea.
- [x] A save on each map of `CUT_OFF_MAPS` loads where it was made, for a player who came by the water.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
