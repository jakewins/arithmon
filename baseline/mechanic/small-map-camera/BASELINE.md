---
feature: Where a map is on the screen when it is smaller than the screen
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/camera/camera.py
  - tuxemon/map/tuxemon.py
  - pyscroll orthographic.py, BufferedRenderer.center (not in upstream/, installed with it)
setup:
  map: each map below
  tile: MAPS in capture.py
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Small maps on the screen

## Summary

The screen shows 256x144 pixels, 16x9 tiles, at each window size. In a direction in which a map is smaller than that,
the map is in the middle and never moves. In the other direction the picture follows the player and stops at the
edges of the map. The area around the map is black.

## Behavior

"Corner" is where the top left corner of the map is on the screen, in pixels of the 256x144 screen. It was the
same at `scale=1` and `scale=5` on the first tile of each map. For each map, `capture.py` puts the camera on each tile with `camera_position`. All facts
are driver output, and the picture has the name of the map.

- **B1** Narrower and lower than the screen. The corner is the same for each tile:

  | Map | Tiles | Corner |
  |---|---|---|
  | spyder_bedroom, spyder_downstairs | 9x7 | 56,16 |
  | spyder_paper_rival_bedroom, spyder_paper_rival_office | 7x7 | 72,16 |
  | spyder_paper_manor, spyder_cotton_house1, spyder_cotton_house2 | 10x8 | 48,8 |

- **B2** Narrower, exactly as high (spyder_paper_daycare, 14x9): the corner is 16,0 for each tile.
- **B3** Narrower only. x never changes, and y goes from 0 to the lowest value, where the map's bottom edge is at the
  bottom of the screen:

  | Map | Tiles | Corner x | Lowest y |
  |---|---|---|---|
  | spyder_paper_scoop, spyder_cotton_scoop, spyder_healing_center | 13x11 | 24 | -32 |
  | spyder_paper_rival_downstairs | 11x12 | 40 | -48 |
  | spyder_cotton_cafe | 12x12 | 32 | -48 |
  | spyder_omnichannel1 | 14x21 | 16 | -192 |

- **B4** Exactly as wide (spyder_greenwash_level3, 16x14): x is 0 for each tile, y goes from 0 to -80.
- **B5** Larger (spyder_paper_town, 40x20): x goes from 0 to -384 and y from 0 to -176. Nothing outside the map shows.
- **B6** Walking up in spyder_cotton_cafe from (6,10) to (6,3): y stays at -48 until the player is at 7.0, is -40 at 6.5,
  -32 at 6.0, -8 at 4.5, and stays at 0 from 4.0. x stays at 32 (`effects.py walk`).
- **B7** The area around the map is black (the pixel at 2,2; spyder_bedroom.png).
- **B8** `camera_position 0,0` in the bedroom moves nothing. `camera_position 9,3` is refused, as it is outside the map
  (`effects.py bedroom`).
- **B9** A bubble is above the player's head on the centered map (bubble.png). The tint of `set_layer` covers the whole
  screen, also the black area, which becomes 51,25,0 for `102:51:0:128` (tint.png). The picture of
  `change_bg` covers the whole screen (picture.png). The text box is at the bottom of the screen, partly over the black
  area (text.png). A choice menu is in the middle of the screen (menu.png).
- **B10** During `screen_transition` the map stays where it is, and all of the screen fades (fade-30.png).
- **B11** A map without the property `edges: clamped` follows other rules: the player is always in the middle, and the area
  outside the map shows. In the campaign these are only spyder_timber_walledgarden1 (16x12) and
  spyder_timber_walledgarden2 (16x20). In the first, x goes from 120 to -120 and y from 64 to -112. The second is
  from source, not observed: tuxemon/map/tuxemon.py, `initialize_renderer`.

No campaign map is lower than the screen and not narrower, and none is exactly 16x9.

From source, not observed: pyscroll centers with pygame's `Rect.clamp_ip`, which puts a rectangle that is too large
in the middle. Sizes are multiples of 16, so the corner is always on a whole pixel.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/mechanic/small-map-camera/capture.py` runs all maps. With `<map> <x,y> <scale>` it runs one.

`baseline/tools/run baseline/mechanic/small-map-camera/effects.py walk|bedroom|fade`
