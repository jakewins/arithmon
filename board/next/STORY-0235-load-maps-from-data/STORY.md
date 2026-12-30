# STORY-0235: load-maps-from-data

## Description

Adding a map today means editing `maps.ts`, listing its events file in `OverworldScene.preload` and naming its tilesets by hand. Most later stories add or replace a map, so they would all collide on those files. Make the game find a map and its events from data, and load them when the player goes there.

Covers: mechanic:data-by-hand, action:transition_teleport
Depends on: STORY-0400
Touches: src/game/scenes/OverworldScene.ts, src/game/data/maps.ts, src/game/event/actions/transitionTeleport.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/map/loader.py (how a map names its tilesets, yaml and properties)

## Our files

- `src/game/scenes/OverworldScene.ts`
- `src/game/data/maps.ts`
- `src/game/event/actions/transitionTeleport.ts`

## What to build

- Read tilesets, size, `inside`, `map_type`, `slug` and the north, south, east and west names from the map's own JSON instead of repeating them in `MAP_REGISTRY`.
- Load a map's JSON, tilesets and events file on the way into it. Do not preload every map at the start.
- Keep one list of known maps that a script can write. A new map needs no change to a `.ts` file by hand.
- Give the battle background a data source per map, because `set_environment` arrives in a later story.

## Baselines to capture

- `baseline/mechanic/map-loading`

## Out of scope

- Bringing in new maps (STORY-0238). Changing what is in the maps we have.

## Acceptance Criteria

- [ ] Every map that worked before still loads, and `src/__tests__/maps.test.ts` covers the new lookup.
- [ ] Dropping a map's JSON, tilesets and events file in `public/assets` and running the list script is enough to teleport there with the debug bridge.
- [ ] `location_type` and `location_inside` answer from upstream's map properties. Paper Town is a town and Route 1 a route.
- [ ] Loading a map that does not exist throws an error that names it. It does not leave the player where they were without a word.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
