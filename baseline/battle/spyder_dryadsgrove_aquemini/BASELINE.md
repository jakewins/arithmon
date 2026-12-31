---
feature: The five nymphs of Dryad's Grove
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dryadsgrove
  tile: beside each, see START in capture.py
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]
---

# The five nymphs of Dryad's Grove

## Summary

Five trainers with three monsters of level 50 each. Only Ferris can't be avoided, and only at the door to Cotton Town. "Output `win ferris`" is what `capture.py win ferris` prints, and so on.

## Behavior

- **B1** Each fights when spoken to, and all but Sylvia by sight; then the player stands still and the trainer walks up to them. Each win pays $1,500 (outputs `win`):

  | Who      | Stands       | Sees                      | Team, all level 50                 |
  | -------- | ------------ | ------------------------- | ---------------------------------- |
  | Aquemini | (34,15) up   | (34,14), (34,13), (34,12) | Vivitrans, Nudimind, Noctalo       |
  | Ignatia  | (24,8) right | (25,8), (26,8), (27,8)    | Vivicinder, Masknake, Criniotherme |
  | Petra    | (15,5) down  | (15,6), (15,7)            | Vivitron, Sumchon, Exapode         |
  | Ferris   | (37,6) down  | (37,7), (37,8)            | Viviteel, Allagon, Araignee        |
  | Sylvia   | wanders      | nothing                   | Viviphyta, Dandylion, Narcileaf    |

- **B2** Texts:

  | Who      | Before                                                 | After a win                                                        |
  | -------- | ------------------------------------------------------ | ------------------------------------------------------------------ |
  | Aquemini | "Welcome to our grove, mortal."                        | "Pray you survive your visit."                                     |
  | Ignatia  | "We are more than we appear."                          | "You are more than you appear."                                    |
  | Petra    | "Crack nature's molds!"                                | "Ungrateful man."                                                  |
  | Ferris   | "Do you realize you disturb the slumber of centuries?" | "Maybe it is time for us to go into the world."                    |
  | Sylvia   | "The seasons turn with Volcoli's dance."               | "We nymphs wax and wane in power with the passing of the seasons." |

- **B3** After a win they stay where they are and **say nothing at all** when spoken to; nobody fights again. On the next visit they are gone for good, and their tile is free.
- **B4** After a loss to Ferris there are no words; the player wakes at the last place with the same money (output `lose ferris`).

## Looks like a fault upstream

- **The game crashed in one of three fights with Petra** (output `win petra`; seeds 1 and 2 went well): Exapode had fainted while its Lifeleech was still on Rockitten. The same fault as with Dracune: `baseline/map/spyder_route5`.
- Petra calls every player "man".

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_dryadsgrove_aquemini/capture.py"
for n in aquemini ignatia petra ferris sylvia; do $R win $n; done; $R win petra 1; $R win petra 2; $R lose ferris
```
