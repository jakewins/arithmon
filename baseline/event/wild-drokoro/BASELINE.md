---
feature: Drokoro
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dragonscave.tmx
setup:
  map: spyder_dragonscave
  tile: [13, 5]
  variables: driver default (`POST_INTRO`), dragonscavebenden2 yes, dragonscavemal yes
  items: tuxeball 5
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]
---

# Drokoro

## Summary

A wild Drokoro of level 50, once. However the battle ends, it is gone and the tunnel behind it opens. The battle itself, with experience, dice and every end, is in `baseline/mechanic/scripted-wild-battle` (B1 to B8); this file has the place. Pictures and outputs `drokoro`: `baseline/map/spyder_dragonscave`.

## Behavior

- **B1** Drokoro is one large picture at (12,4) (drokoro.png). A works from all tiles around it: (13,5) to (16,5) up, (12,3) up and right, (17,3) up and left, (17,4) and (18,2) left, (11,2) right (output `press`). It never attacks by itself.
- **B2** "Rawr!", then the battle: Drokoro 50, 357 HP; chameleon, muddle, supernova, bubble_trap.
- **B3** Won, caught, run from, lost: each time `dragonscavedrokoro:yes`, Drokoro is gone, and the wall `drokoro` is taken away (outputs `drokoro won`, `caught`, `run`, `lost`; drokoro-gone.png). It never comes back.
- **B4** Before that there is no way to (16,2) and the hole; after it there is one, and (16,1) up leads into the Cotton Tunnel.
- **B5** After a loss the player wakes at the stored place, with the way open.
- **B6** Benden's words in the tunnel ask only whether Drokoro was ever caught (`baseline/map/spyder_cotton_tunnel` B6). "It... escaped!" comes also when it was beaten.

## Reproduce

`baseline/tools/run baseline/map/spyder_dragonscave/capture.py drokoro won`, the same with `caught`, `run`, `lost`
