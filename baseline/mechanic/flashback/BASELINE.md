---
feature: The two flashbacks of the rival's house, and the camera and fade actions of scenes
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_downstairs.yaml
  - mods/tuxemon/maps/spyder_paper_daycare.yaml
  - tuxemon/event/actions/set_template.py
  - tuxemon/event/actions/camera_position.py
  - tuxemon/event/actions/screen_transition.py
setup:
  map: spyder_paper_rival_downstairs
  tile: [7, 9]
  variables: {}
  party: [[budaye, 5]]
---

# Flashbacks in the rival's house

## Summary

The package shows Billie and Granny in the daycare. The TV shows Billie at the TV. In both, the player is invisible and the screen has a brown tint. After both, the player looks as before and can walk.

The tile of a walking character is the one it walks to. Images with the same number as a step below show that step. `grandma-01` to `-05` and `-41` to `-43` are dark because of the fade.

## Behavior

### Package (`grandma-*.png`)

- **B1** Interact at (7,9), facing right. Two pages: "For Billie, from Grandma. Memories of Grandpa Bernard." and "Do you want to uncover a piece of Billie's backstory?" Then NO and YES, with NO selected.
- **B2** YES goes to the daycare. The player is at (0,3), facing right, with the look `invisible` (grandma-08).
- **B3** The tint 102:51:0:128 covers the whole screen, also the empty margins beside the map (grandma-08).
- **B4** Granny is at (3,6), facing right. Billie starts at (13,7), walks left along row 7 to (8,7), up to (8,6), and left to (4,6). Billie then faces left (grandma-01 to -13).
- **B5** 13 pages follow, grandma-14 to -26. The text is that of the keys `spyder_billie_flashback1` to `12`; the ninth has two pages. Odd keys and key 12 are at the top of the screen, the others at the bottom.
- **B6** Billie walks (4,7), (3,7), (3,8) and is gone (grandma-28 to -32).
- **B7** Granny walks (2,6), (2,5), (2,4), (2,3) and faces up (grandma-32 to -36).
- **B8** Four pages at the bottom, from "Oh dear, how much I would like you to be close to me, Bernard..." (grandma-37 to -40).
- **B9** The tint goes black and the map changes to the rival's house at (7,9), facing right. One frame after arrival the look is the old one and the tint is gone (driver output, frames 2314 and 2315).
- **B10** At the end `billie_grandma` is `done` and `flashback` is `off`. The player can walk (grandma-after).

### TV (`tv-*.png`)

- **B11** Interact at (5,8), facing up. After YES the player is at (6,8), facing left and invisible. Billie is at (4,8), facing up. The tint is that of B3 (tv-01).
- **B12** After 1 second there are nine pages, tv-02 to -10. Pages of the Reporter are at the top, pages of Billie at the bottom.
- **B13** 1 second after the last page, Billie and the tint are gone, and the player has the old look at (6,8), facing left. The player can walk in all directions (tv-12, tv-after).

### TV after the package (`tv-after-package-*.png`)

- **B19** With `billie_grandma` at `done`, the event "Default Template" runs one frame after "TV Yes" (frames 323 and 322). So the player is visible at (6,8), facing left, and there is no tint, from the first image to the last. Billie, the texts and the end are as in B11 to B13.

### Single actions (`camera.py`, in Paper Town)

- **B14** `camera_position 24,14` centers the screen on the middle of that tile at once and stops following the player (camera-to-24-14).
- **B15** Near the edge, the screen stops at the edge of the map (`camera_position 0,0`, camera-to-0-0).
- **B16** A tile outside the map is refused with an error in the log.
- **B17** `camera_position` without arguments goes back to the player and follows again (camera-back).
- **B18** `screen_transition 1` takes 2 seconds: 1 to black and 1 back (driver output: 2.02 s).

## Assets

- `mods/tuxemon/sprites/invisible.png`: an empty sheet. Ours: none, `set_template` hides the sprite.

## Reproduce

```
baseline/tools/run baseline/mechanic/flashback/capture.py grandma
baseline/tools/run baseline/mechanic/flashback/capture.py tv
baseline/tools/run baseline/mechanic/flashback/capture.py tv-after-package
baseline/tools/run baseline/mechanic/flashback/camera.py
```
