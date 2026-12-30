---
feature: The grass that moves under the player
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/play_map_animation.py
  - tuxemon/animation_entity.py
  - tuxemon/surfanim.py
  - mods/tuxemon/db/animation/tileset.yaml
  - mods/tuxemon/maps/spyder_route1.tmx
setup:
  map: spyder_route1
  tile: [11, 13]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Moving grass

## Summary

Each step onto a grass tile makes a few light green leaves fly up at the player's feet for a fifth of a second. The same
event rolls for a wild monster: `baseline/mechanic/random-encounters`.

"Output `step`" is what `capture.py step` prints, and so on. The action `random_encounter` was taken out of the events for
the capture, so that the walk goes on.

## Behavior

- **B1** Two pictures of 16x16, 0.1 s each, one time: step-0.png, then step-1.png. Before and after there is nothing, as in
  still.png. The pictures show the 3 by 3 tiles around the player.
- **B2** It starts one frame after the player's step has ended, on the tile that the step went to: frame 17 for a step of 16
  frames, to the right and to the left (output `step`).
- **B3** It stays on its tile when the player walks on. With the key held down it plays anew on each tile: starts at frames
  17, 33 and 49.
- **B4** The player is drawn over the leaves.
- **B5** Standing still does nothing. Neither does the ledge tile (13,10) on the way from (13,9) to (13,11); the grass moves on
  (13,11).
- **B6** A key press against something solid moves the grass on the player's own tile, though the player stays:
  seen on (10,13) facing left. The roll for a monster does the same (random-encounters).
- **B7** It has no sound.
- **B8** On Route 1 it moves on 136 tiles, all in the six zones below, and on no other. Each tile that can be stepped
  on was tried (output `where`, with a drawing).

  | Zone | Tiles |
  |---|---|
  | (10,3) | 9 by 3 |
  | (13,7) | 7 by 3 |
  | (10,11) | 6 by 4 |
  | (20,11) | 8 by 4 |
  | (4,13) West | 4 by 3, without (6,13) and (7,13), which are trees |
  | (32,14) East | 6 by 4, without (33,15) and (36,16), which are rocks |

- **B9** Only the player does it. Bjorn walks through grass without it (from source: each event names `player`).
- **B10** The campaign has 216 such events on 10 maps, all with `grass,0.1,noloop,player`: routes 1 to 6 and A,
  Citypark, the Greenwash greenhouse and Dryad's Grove. From source, not observed.

## Assets

- mods/tuxemon/animations/tileset/grass.png: 32x16, the two pictures side by side.

## Reproduce

```bash
baseline/tools/run baseline/mechanic/grass/capture.py step
baseline/tools/run baseline/mechanic/grass/capture.py where
```
