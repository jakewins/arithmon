---
feature: The Drokoro in the Dragon's Cave, a character that is one large picture
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dragonscave.tmx
  - mods/tuxemon/db/npc/spyder_dragonscave_npcs.yaml
  - tuxemon/map/view.py
setup:
  map: spyder_dragonscave
  tile: [12, 8]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The Drokoro (`spyder_drokoro`)

## Summary

Shows where upstream draws an object that is larger than a tile.

## Behavior

"Output" is what `capture.py` prints.

- **B1** It stands at (12,4) (output "npc").
- **B2** The picture is 96x64 and starts at the left edge of its tile, so it reaches five tiles to the right and
  none to the left (standing.png: the player at (12,8) is below its left part).
- **B3** The picture starts 32 pixels, half its height, above the top of its tile. It ends 16 pixels below that tile
  (standing.png; the rule is from source, view.py, `_position_surfaces`).
- **B4** The picture stays the same when it is told to face left, right, up or down (output "same picture").

## Assets

- upstream/mods/tuxemon/sprites_obj/drokoro.png: public/assets/sprites/drokoro.png

## Reproduce

`baseline/tools/run baseline/npc/spyder_drokoro/capture.py`
