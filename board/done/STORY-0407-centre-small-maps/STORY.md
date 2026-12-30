# STORY-0407: centre-small-maps

## Description

Upstream draws a map that is smaller than the screen in the middle of it. Ours sits at the left, 16 to 24 px off, in houses and other small rooms. Three stories measured it (0244, 0247, 0401) and each left it to another.

Depends on: STORY-0235, STORY-0401, STORY-0244 (they change the same scene, the draw order and the text layer)
Touches: src/game/scenes/OverworldScene.ts

## Upstream sources

- `upstream/tuxemon/camera/camera.py`
- `upstream/tuxemon/map/view.py`, and pyscroll's `BufferedRenderer` (`clamp_camera`, map centring)

## What to build

- Centre the map in each direction in which it is smaller than the screen, as upstream, with the same colour around it.
- Keep the 8 px of STORY-0400 and `camera_position` (STORY-0247) right on small and large maps.

## Baselines to capture

- `baseline/mechanic/small-map-camera`: a room narrower than the screen, one lower than it, one that is both, and a room exactly as large.

## Acceptance Criteria

- [x] On every real copy of a map smaller than the screen, the map is where upstream draws it, to the pixel.
- [x] Both flashbacks, bubbles, tints, full-screen pictures and text boxes are still in place there.
- [x] Large maps look as before.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against the baseline above.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
