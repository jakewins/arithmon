---
feature: The dialog box, its places, text and keys
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/translated_dialog.py
  - tuxemon/event/actions/char_talk.py
  - tuxemon/states/dialog_state.py
  - tuxemon/ui/dialogue.py
  - tuxemon/ui/text.py
  - tuxemon/ui/text_paginator.py
  - mods/tuxemon/db/dialogue/dialogue.yaml
setup:
  map: spyder_paper_town
  tile: [20, 19]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
  name: Red
  scale: 5
---

# The dialog box

## Summary

A box a quarter of the screen high and 80% wide shows text letter by letter. `translated_dialog` can put it
in nine places and align its text. One line of text may hold several pages. Text that does not fit is cut off.

## Behavior

All pixels are of the 1280x720 screen at scale 5, as left, top, width, height. The screenshots have that
size. "Output" is what `capture.py` prints.

### Place and look

- **B1** With no place the box is at (128, 540, 1024, 180): bottom, in the middle (plain.png).
- **B2** The other places move the box and do not change its size (output "box"; one PNG for each place):

  | place | left, top |
  |---|---|
  | topleft, top, topright | (0, 0), (128, 0), (256, 0) |
  | left, center, right | (0, 270), (128, 270), (256, 270) |
  | bottomleft, bottom, bottomright | (0, 540), (128, 540), (256, 540) |

- **B3** `spyder_timber_cafe_flashback1,,bottomright` puts the box at (256, 540), and breaks the first page
  after "what", "cancel" and "because of" (bottomright.png).
- **B4** The border is `gfx/borders/borders.png` at 5x, 30 pixels on each side: dark line, two purples. The
  inside is #f8f8f8 (plain.png).
- **B5** The font is PressStart2P at 25 pixels, color #0a0a0a, with a #c0c0c0 shadow 2 pixels right and
  down. Lines are 25 pixels apart, with no gap. A line holds 38 characters (plain.png, five-lines-1.png).
- **B6** Text starts at the top left of the inside. The fourth and fifth arguments align it: left, center,
  right and top, center, bottom (item-center.png, text-center-at-bottom.png, text-right-bottom.png).
- **B7** An unknown place or alignment acts as the default (output "unknown-place").
- **B8** The sixth argument is a style of dialogue.yaml with other colors and border
  (style-black-orange.png). No campaign line gives one.
- **B9** There is no arrow or other sign that the page is complete or that more pages follow (pages-1.png).

### Portraits

- **B10** The second argument names a portrait: a party slot, a monster or an NPC. Upstream loads it and
  gives it a place above the left end of the box, but never draws it. The screen is the same as with no
  portrait (portrait-monster.png; output "only the map shows there: True" for all three kinds).
  No campaign line names a portrait.

### Pages and lines

- **B11** In `translated_dialog` each `\n` starts a new page (output "pages"; pages-1.png, pages-2.png).
- **B12** In `char_talk` there is one page only, and each `\n` starts a new line in it
  (talk-spyder_dojo_kataro-1.png, talk-spyder_walled_midas-1.png). It is always at the bottom.
- **B13** Spaces at the start of a page or line are not shown (pages-2.png).
- **B14** A page that is too long does not go on to a next page. Four lines fit. Of the fifth line the top
  20 of 25 pixels show, and the sixth and later lines are never shown (five-lines-1.png, six-lines-4.png,
  talk-spyder_walled_midas-1.png). This looks like an upstream bug: Midas shows 5 of 16 lines.

### Time and keys

- **B15** The box grows from its middle for 0.2 seconds, from 10% of its size, quickly at first
  (output "opening rects"; opening.png). There is no text until it is open. It closes at once.
- **B16** A letter appears each 0.025 seconds. Spaces take no time: 106 letters take 2.65 seconds (output
  "letters"; drawing.png). The setting says 0.05, but `base_client.py` and `dialog_state.py` both
  update the text in each frame.
- **B17** The confirm key while text is being drawn shows the rest of the page (output "a while drawing").
- **B18** The confirm key on a finished page goes to the next page, which is again drawn letter by letter,
  or closes the box after the last (output "a on a finished page").
- **B19** Holding the confirm key does not go on by itself (output "a held").
- **B20** The cancel key does nothing (output "b on a finished page").
- **B21** The confirm key while the box still grows starts the text early, and the letters drawn before the
  box is open are then lost: "    : I'm still fuming" (pressed-while-opening.png). An upstream bug.

## Assets

- upstream/mods/tuxemon/gfx/borders/*.png
- upstream/mods/tuxemon/font/PressStart2P.ttf: public/assets/font/PressStart2P.ttf

## Reproduce

`baseline/tools/run baseline/ui/dialog-box/capture.py`
