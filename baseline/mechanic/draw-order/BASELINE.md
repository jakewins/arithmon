---
feature: What is drawn in front of what on the map
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/map/view.py
  - tuxemon/map/tuxemon.py
  - pyscroll orthographic.py, _draw_surfaces (not in upstream/, installed with it)
setup:
  map: spyder_paper_daycare
  tile: [3, 7]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Draw order

## Summary

Characters are sorted by where they are, never by who was created first. In one column the one further down
is in front. The tile layers from the fourth up cover a character only on the tile that has the lowest edge of
the picture, so a head shows in front of the tile above.

Upstream sorts by x before y. That looks wrong in the middle of a sideways step and beside wide objects. See
"Where upstream looks wrong".

## Behavior

"Output" is what `capture.py` prints: the list that pyscroll gives to pygame for one frame, from back to front.
It runs at `scale=5`, the size players get. Granny Piper stands at (3,6) in the daycare.

### Characters

- **B1** Player at (3,7), below her: in front of her (output, piper-below.png).
- **B2** Player at (3,5), above her: behind her (output, piper-above.png).
- **B3** Player at (2,6) or (4,6): the pictures do not overlap (piper-left.png, piper-right.png). In the list the
  one further right is in front.
- **B4** Passing below from (2,7) to (4,7): behind her until (3,7), then in front (output at 2.25, 2.5, 2.75, 3.25,
  3.5 and 3.75; piper-pass-below-1-half.png, piper-pass-below-2-half.png).
- **B5** Passing above from (2,5) to (4,5): behind her until (3,5), then in front (output, piper-pass-above-1-half.png,
  piper-pass-above-2-half.png).
- **B6** Objects follow the same rule. The blue statue at (4,9) in Cotton Town: player at (4,8) behind it, at (4,10)
  in front (output, statue-above.png, statue-below.png).

### Tiles

- **B7** Layers 1 to 3 are under characters and layers 4 and up can cover them, by position and not by name. The
  fence at (24,4) in Paper Town is on "Tile Layer 4" and covers (output, fence-behind.png).
- **B8** Only the tile at the lowest edge of the picture covers. Player at (24,4): the fence is over the player's body
  (fence-behind.png). At (24,5): nothing is, and the head is in front of the fence (fence-in-front.png).
- **B9** In mid-step the tile below covers from the first frame, and the tile above stops at the first frame (output:
  from (14,14) to (14,15) on Route 1, tile (14,15) covers at 14.25, 14.5 and 14.75; from (15,11) to (15,12) in Paper
  Town, tile (15,11) covers at 11.0 and not at 11.06).
- **B10** Tree top: player at (14,15) on Route 1, the tip of the tree is over the feet (tree-top.png). Player at
  (20,16) in Paper Town: in front of trees and fence (tree-row.png).
- **B11** Roof: player at (26,5) in Cotton Town, only the head shows above the ridge (roof-ridge.png). Player at (9,2)
  in Paper Town, inside the roof: the roof covers the body, but the top of the hat shows on it
  (roof-inside.png), because it is on the tile above.
- **B12** Doorway: player at (20,5) in Paper Town, the head is in front of the daycare door (door-front.png). Nothing
  covers the player on the step into the door (output at 4.75, 4.5 and 4.25). The screen is fading by then.

### On top of the map

- **B13** Bubbles are in front of all characters (output, bubbles.png).
- **B14** The tint of `set_layer` is over the map, the characters and the bubbles (bubbles-tint.png).
- **B15** From source, not observed: bubbles are on layer 100, so no tile covers them (view.py, `BubbleManager`).

### Where upstream looks wrong

- **B16** In B4 her feet are over the player's hat, and in B5 the player's feet are over her hair
  (piper-pass-below-1-half.png, piper-pass-above-2-half.png).
- **B17** The screen at (7,18) in Omnichannel is two tiles wide. Player at (7,17): behind it. Player at (8,17), just as
  far up: in front of it (screen-above-1.png, screen-above-2.png).
- **B18** The Drokoro at (12,4) in the Dragon's Cave: player at (12,3) behind it, but at (17,4), above its feet, in front
  of its wing (drokoro-above.png, drokoro-tail.png). At (14,5): in front (drokoro-below.png).
- **B19** Billie at (24,4) behind the fence, player at (24,5) in front of it: the fence covers the player's head too
  (fence-between.png). Without Billie it does not (B8).
- **B20** Pictures are compared by their top. The barrier at (6,16) in Flower City is 16 pixels high, so at (6,17) its
  top is as high as the player's. Then the one created last is in front, here the barrier (output,
  small-sign-below.png). In that picture nothing visible overlaps. At (7,3) in the Cotton Town art shop, where a
  player cannot walk to, the painting at (7,2) covers the top of the hat (painting-below.png).

## Assets

None.

## Reproduce

`baseline/tools/run baseline/mechanic/draw-order/capture.py`

At `scale=1`, B9 differs: pyscroll's `tall_sprites=2` is two screen pixels, so the tile above goes on covering for
one more pixel of the step.
