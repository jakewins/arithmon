# STORY-0238: import-placeholder-and-missing-maps

## Description

51 of our 73 campaign maps are not upstream's maps. From Route 3 on, somebody drew a small stand-in with the same name and wrote its events by hand: our `spyder_flower_city` is 40x30 with four kinds of tile, upstream's is 40x40. Another 25 maps do not exist here, so doors to them do nothing. Write a script that converts upstream's maps, and use it for these 76.

Covers: mechanic:placeholder-maps
Depends on: STORY-0235, STORY-0237, STORY-0400
Touches: src/game/data/maps.ts, src/game/data/blockedTiles.ts, scripts/generate-blocked-tiles.py, src/game/scenes/OverworldScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- mods/tuxemon/maps/spyder_*.tmx (tiles and most events)
- mods/tuxemon/maps/spyder_*.yaml (33 maps keep events here)
- mods/tuxemon/gfx/tilesets

## Our files

- `src/game/data/maps.ts`
- `src/game/data/blockedTiles.ts`
- `scripts/generate-blocked-tiles.py`
- `src/game/scenes/OverworldScene.ts`

## What to build

- A script which takes map names and writes the JSON map, the tileset images and one events yaml that joins the `.tmx` events with the `.yaml` events. `scripts/campaign/tiled.ts` and `upstream.ts` already read both.
- Event names repeat within a map upstream (`encounter 3` appears 60 times). Give repeats a number, do not lose them.
- Keep upstream's map names. Rename our `spyder_dragons_cave`, `spyder_dryads_grove`, `spyder_routeA`, `spyder_routeB` and `spyder_routeC` to upstream's spelling, because doors name them that way. Map old names when a save is loaded.
- Run it for every map the inventory calls a placeholder or missing. Leave the 22 copied maps to their own stories.
- Keep tileset images small enough for the browser. Reuse those we ship and list new ones in `CREDITS.md`.

## Baselines to capture

- `baseline/map/spyder_flower_city`
- `baseline/map/spyder_tunnel_below`

## Out of scope

- Making the events on these maps work. Each map has its own story for that. `spyder_test_map`, which is a developer map.

## Acceptance Criteria

- [x] `npx tsx scripts/campaign/inventory.ts` shows no placeholder and no missing map, no door to a missing map outside the 22 copied maps, and walkability `matches` for all 76.
- [ ] (All open, the data is equal, the reviewer looked at 32: see QA.md) Every imported map opens in the browser without an error and looks like upstream. Compare a screenshot of each with the Tiled export.
- [x] Running the script twice gives no diff.
- [x] A save made on a renamed map loads.
- [ ] (All but Flower City B11, the trades, which are left out on purpose) The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
