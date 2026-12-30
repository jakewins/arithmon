---
feature: The package in Billie's house and its flashback
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_downstairs.yaml
  - mods/tuxemon/maps/spyder_paper_daycare.yaml
setup:
  map: spyder_paper_rival_downstairs
  tile: [7, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The package and its flashback

## Summary

The package asks if the player wants to see Billie's backstory. It asks until the first NO or YES, and never again.
The scene itself, step by step, is in `baseline/mechanic/flashback` B1 to B10. This adds the answers, the music and
what is left.

## Behavior

"Output" is what `capture.py no|cancel|yes` prints.

- **B1** The package is at (8,9). From (7,9) or (8,8) it says "For Billie, from Grandma. Memories of Grandpa
  Bernard." and "Do you want to uncover a piece of Billie's backstory?", then NO and YES, with NO chosen
  (package-1.png, package-2.png, question.png; `baseline/map/spyder_paper_rival_downstairs`, Objects).
- **B2** NO sets `billie_grandma` to `no`. The player can walk at once. From then on the package only says "For
  Billie, from Grandma. Memories of Grandpa Bernard.", also after leaving the house. The flashback is lost (output
  no).
- **B3** The cancel key closes the menu and sets nothing, so the next press asks again (output cancel).
- **B4** YES sets `billie_grandma` to `yes` and `flashback` to `on` and plays the scene in the daycare, 17 pages
  (output yes).
- **B5** The music changes to `music_cathedral_theme` with the daycare, and back to `music_home` in Billie's house.
  There is no sound effect (output yes, "maps and music").
- **B6** At the end the player is at (7,9), facing right, visible and free. `billie_grandma` is `done`, `flashback`
  is `off`. The package then only says its first page, also after leaving the house (output yes).
- **B7** The scene leaves nothing in the daycare: Granny is at (3,6), facing right, and says what she would have
  said without it (output yes, "daycare afterwards").
- **B8** With `billie_grandma` at `done` the TV scene looks different: `baseline/mechanic/flashback` B19.

## Looks like a fault upstream

- B2: one NO, the choice that is selected first, closes the flashback for good.

## Reproduce

`for a in no cancel yes; do baseline/tools/run baseline/event/billie-grandma-flashback/capture.py $a; done`
