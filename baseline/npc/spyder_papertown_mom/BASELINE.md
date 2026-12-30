---
feature: Mom, downstairs at home
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_downstairs.tmx
  - tuxemon/entity/behavior/base.py
setup:
  map: spyder_downstairs
  tile: [8, 5]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Mom (`spyder_papertown_mom`)

## Summary

She walks around the kitchen, one step a second, and stops to talk.

## Behavior

"Output" is what `capture.py` prints.

- **B1** She is created on (5,5) and takes her first step at once (output "appears").
- **B2** In 300 seconds she takes 300 or 301 steps and visits these 25 tiles, all in the box from (1,2) to (7,5):
  row 2 x 1 to 7, row 3 x 1 to 7, row 4 x 2 to 5, row 5 x 1 to 7. She is never on furniture ((1,4), (6,4), (7,4)) and
  never on the doors (0,1) and (4,6) (output, paces.png).
- **B3** The player at (4,3) talks to her at (3,3). She stands still, turns to the player and says "Good morning
  sunshine! Rest here any time you like." (output "talk" and "says", talk.png).
- **B4** She does not move while the text is open, and not after it as long as the player looks at her: 10 seconds each
  (output "10 s later", "10 s after").
- **B5** The second talk says "Oh, you found yourself a tuxemon. Congratulations!"
- **B6** A talk in mid-step works. She turns, finishes her step and stands still. She can then be one tile further, no
  longer next to the player: (4,2) to (5,2) with the player at (4,3) (output "talk in mid-step").

## Assets

None new.

## Reproduce

`baseline/tools/run baseline/npc/spyder_papertown_mom/capture.py`
