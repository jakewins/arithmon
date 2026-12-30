---
feature: What Mom says as the campaign goes on
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_downstairs.tmx
setup:
  map: spyder_downstairs
  tile: [4, 5]
  variables: driver default (`POST_INTRO`), and the variables in the table
  party: []
---

# Mom's lines

## Summary

Mom has six texts. The first comes once, the others depend on how far the player is. She only talks.

## Behavior

"Output" is what `capture.py` prints. The battle and the variables were set by the script, not played.

- **B1** Mom turns to the player and the pages come at the bottom of the screen (first-1.png, first-2.png).
- **B2** What she says (output):

  | State | Pages |
  |---|---|
  | `spokenmom` not set | "Good morning sunshine! Rest here any time you like." / "Why am I saying that? You live here!" |
  | no monster in the party | "Hello dear. I should get on with my inventing." / "Can't you occupy yourself?" / "Back in my day, we could amuse ourselves with anything - a stick, a rock, rubbish we found in bins ..." |
  | a monster in the party | "Oh, you found yourself a tuxemon. Congratulations!" / "Why don't you head over to the next town and explore?" |
  | `spyder_route3_zoolander` was beaten | "Welcome back! Look at you, growing up so fast." |
  | the same, and `captainreturns:yes` | "You know, Granny Piper next door has opened up her Daycare Center." / "Well, not everyone can be an inventor, I guess." |
  | the same, and `omnichannelradioannounce:yes` | "Congratulations! You took down the corporations!" / "Of course, now lots of people don't have a job ... but you did the right thing. I think." |

- **B3** The first row sets `spokenmom` to `yes`. It comes first in each state, also at the very end (output "first
  talk ever"). No other row sets anything, and each repeats at every talk.
- **B4** The radio alone does not change her text: without `captainreturns` she still says "Welcome back! ..."
  (output "the captain not back").

## Looks like a fault upstream

The conditions of the later rows do not leave out all of the earlier ones. In odd states two dialogs open at once,
and the player reads one after the other (output, the last three talks):

- **B5** `captainreturns:yes` and Zoolander not beaten: "Oh, you found yourself a tuxemon. ...", then the text of the
  captain or of the radio. Whether a player can get there without that battle was not checked.
- **B6** No monster in the party after the radio: "Congratulations! You took down the corporations! ...", then
  "Hello dear. ...".

## Reproduce

`baseline/tools/run baseline/event/mom-later-lines/capture.py`
