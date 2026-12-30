# STORY-0236: animate-map-tiles

## Description

Upstream has animated tiles, such as signs, on the map. 16 campaign maps use animated tiles, and our game never plays them. The mart sign in Paper Town, at 16,10 and 16,11, moves upstream and stands still in ours. Our `spyder_paper_town.json` has also lost the frames, so the file needs its tileset data again.

Covers: mechanic:animated-tiles
Depends on: STORY-0400
Touches: src/game/scenes/OverworldScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- mods/tuxemon/gfx/tilesets (`animation` in the .tsx files)
- mods/tuxemon/maps/spyder_paper_town.tmx

## Our files

- `src/game/scenes/OverworldScene.ts`

## What to build

- Put the tileset data back into `public/assets/maps/spyder_paper_town.json`. Its `tiles` lists are empty, other maps have theirs.
- Play every tile's frames with the times the tileset gives, on each layer and at the right depth.
- Tiles of one kind move in step.
- Do nothing for maps without animated tiles, and keep the frame rate on the 40x40 maps.

## Baselines to capture

- `baseline/mechanic/animated-tiles`

## Out of scope

- Grass that shakes under the player (0256). Animations of actions (0279).

## Acceptance Criteria

- [x] The mart sign in Paper Town, and the nine animated tiles on Route 1 (one is at 27,3), move at upstream's speed.
- [x] Animation goes on during a dialog as upstream does, and starts again after a battle.
- [x] `qa/side-by-side.ts` still compares pictures of the same frame, or the journal says how to.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
