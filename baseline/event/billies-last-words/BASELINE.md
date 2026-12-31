---
feature: Billie's last words
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_walledgarden2.tmx
setup:
  map: spyder_timber_walledgarden2
  tile: [7, 18]
  variables: driver default (`POST_INTRO`), kernelquest done, datacenterbillie yes; the item `gold_pass`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]], spyder_walled_midas set as beaten
---

# Billie's last words

Pictures and script: `baseline/map/spyder_timber_walledgarden2`.

## Summary

The last scene of the campaign. In upstream's game it comes only after a crash (`baseline/battle/spyder_walled_midas` B4), so it was seen by setting Midas as beaten and entering the room.

## Behavior

- **B1** With Midas beaten, wherever the player stands in the room, once: Billie appears at (9,19) and walks up beside them. "Well hello, Red." / "You scrub up alright." / "Don't worry, I'm not going to battle you." / "I don't want my win rate to get any worse." (billie-1.png). Walks back to (9,19) and is gone. `walledbillie:yes`.
- **B2** The player is free (end.png). No credits, no picture, no new music. The door out works, and the six trainers stand as before (output `billie`).
- **B3** In end.png the last text still stands on the black area below the room, although it is closed.

## Every event

"Talk Billie": B1 to B3. There is no choice.

## Looks like a fault upstream

- B3.

## Assets

None of its own.

## Reproduce

`baseline/tools/run baseline/map/spyder_timber_walledgarden2/capture.py billie`
