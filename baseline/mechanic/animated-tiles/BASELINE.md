---
feature: Map tiles that move, such as flowers and the mart sign
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/gfx/tilesets/*.tsx (`animation`)
  - pyscroll data.py and animation.py (not in upstream/, installed with it)
setup:
  map: spyder_paper_town, spyder_route1
  tile: [15, 12], [27, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 30]]
---

# Animated tiles

## Summary

A tileset gives a tile a list of frames with a time for each. Upstream plays them on every map, in step, and goes on
behind a text, a menu and a lock. 16 maps of the campaign use such tiles, 263 in all.

## Behavior

"Output `town`" is what `capture.py town` prints: for each tile the pictures that the screen shows, as a letter and
its length in frames of 1/60 s. `A8 B10` is picture A for 8 frames, then B for 10.

### Speed

- **B1** The mart sign in Paper Town, at (16,10) and (16,11), has four pictures: empty, the right edge of an M, the M, the
  left edge of it (sign-1.png to sign-4.png). The tileset says 150 ms for each. It takes 9 or 10 frames (outputs `town`,
  `screens`).
- **B2** Flowers have five frames of 250 ms, some of them equal. Each takes 15 or 16 frames, a round 80 (output `route`,
  flower-1.png to flower-5.png).
- **B3** All nine animated tiles of Route 1 move: (27,3), (32,5), (22,7), (27,9), (36,13), (24,16), (27,17), (10,1) and
  (10,9) (output `route`).
- **B4** Upstream sets the time of the next change from the frame of the last one. So each change is up to one frame
  late, and the delays add up (output: 10 frames for 150 ms, where 9 would do).

### In step

- **B5** All tiles with the same times change on the same frame, also those of different kinds: both halves of the sign,
  and flowers of different colors (outputs `town`, `route`).
- **B6** The first change comes one full time after the map opens (output `town`: A8 and A15, one frame was drawn
  before the count).

### Screens

- **B7** The tiles go on during a lock, behind the world menu and behind a dialog (output `screens`).
- **B8** They move after a battle, and after the player went through a door and came back (output `screens`). What they do
  behind the battle can not be seen.

### Depth

- **B9** A moving tile covers what a still one in its place would. The sign is on the fifth layer: the player at
  (16,10) and (16,11) is behind it, and it goes on (output `behind`, behind-10.png, behind-11.png).
- **B10** The flower at (20,9) in Paper Town is under the roof of the mart. It can not be seen (output `town`).

## Assets

The frames are in the tileset images. We have them in public/assets/maps/ with the same names.

## Reproduce

```bash
for part in town route screens behind; do
  baseline/tools/run baseline/mechanic/animated-tiles/capture.py $part
done
```
