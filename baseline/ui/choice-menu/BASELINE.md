---
feature: The choice menu of translated_dialog_choice
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/translated_dialog_choice.py
  - tuxemon/states/choice_state.py
  - tuxemon/ui/menu_options.py
  - tuxemon/menu/menu.py
  - tuxemon/menu/theme.py
setup:
  map: spyder_paper_town
  tile: [20, 19]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
  scale: 5
---

# The choice menu

## Summary

A small window in the middle of the screen, as big as its options need. The dialog before it is gone.

## Behavior

All pixels are of the 1280x720 screen at scale 5. "Output" is what `capture.py <menu>` prints.

- **B1** The menu is in the middle of the screen, with no place argument. The area inside the border is
  70 pixels plus 25 for each letter of the longest option wide, and 45 pixels high for each option:
  yes/no is 145x90 at (567, 315), five towns 320x225 at (480, 247) (output "menu"; yes-no.png, five.png).
- **B2** The border is `gfx/borders/borders.png` at 5x, 30 pixels outside that area. The inside is white
  (yes-no.png).
- **B3** Options are in capitals, PressStart2P at 25 pixels, black, 50 pixels from the left of the area and
  10 below the top of the row, with a #c0c0c0 shadow 2 pixels left and up (yes-no.png, floors.png).
- **B4** The cursor is `gfx/arrow.png` at 5x, at the left of the area and the top of the row. It starts on
  the first option (yes-no.png).
- **B5** Down on the last option goes to the first, and up on the first goes to the last (output "down",
  "up"; yes-no-last.png).
- **B6** A held arrow key moves once, then after half a second one option each frame (output of five,
  "down held").
- **B7** The confirm key sets the variable to the key of the option, such as paper_town (output "after a").
- **B8** The cancel key closes the menu and leaves the variable unset. The event goes on (output "after b").
- **B9** The area is at most 576 pixels high, 80% of the screen. 13 options have no scroll bar and do not
  scroll: the last row is cut 12 pixels from its bottom, below its text (output of thirteen; thirteen.png).
- **B10** With more than 13 options there is a scroll bar 20 pixels wide inside the right edge, over the end
  of the longest option: #edf6f8 with a #c5e8ea slider (twenty.png).
- **B11** The list scrolls only as far as needed to show the whole chosen row: at the bottom when going down,
  at the top when going up (output of twenty; twenty-down-13.png, twenty-last.png, twenty-up.png).
- **B12** The menu grows from its middle for 0.2 seconds (output "opening sizes"). Keys do nothing before
  it is open. It closes at once.
- **B13** The longest list in the campaign has five options, so no player meets B9 to B11. From source, not
  observed: `grep -rhoE "translated_dialog_choice [^ ]*" upstream/mods/tuxemon/maps/spyder*`.
- **B14** A row with "°" is 46 pixels high, not 45 (output of floors).

## Assets

- upstream/mods/tuxemon/gfx/borders/borders.png, upstream/mods/tuxemon/gfx/arrow.png

## Reproduce

`for m in yes-no five floors thirteen twenty; do baseline/tools/run baseline/ui/choice-menu/capture.py $m; done`
