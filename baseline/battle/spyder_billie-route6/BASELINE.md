---
feature: Billie on Route 6
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route6.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route6
  tile: [2, 13]
  variables: driver default (`POST_INTRO`)
  party: [[propellercat, 90]], for a loss [[rockitten, 5]]
---

# Billie on Route 6

## Summary

Billie's sixth fight: four monsters of level 35, at the west end of the route, from two sides. It can't be avoided on the way between the tunnel and the rest of the route.

## Behavior

- **B1** Two events, on the column x=3. Whichever is stepped on first runs, until one is won:
  - (3,11) to (3,15), near the tunnel: Billie appears at the west edge and walks to the player's side; for (3,13) from (0,13) to (2,13), 0.8 seconds (before-3-13.png).
  - (3,8) to (3,10), north of the river: Billie appears at (4,3) and walks down to (4,8), 1.3 seconds. Billie faces down, the player up (before-3-8.png).
- **B2** "Let's make it quick. I have a spa appointment in an hour.", then the battle:

  | Monster                                                                                                    | Level |        | Techniques                                              |
  | ---------------------------------------------------------------------------------------------------------- | ----- | ------ | ------------------------------------------------------- |
  | what Billie took at the start (`billie_choice`), here Budaye; with `agnite` it is Agnite (output `choice`) | 35    | male   | stabilo, overgrowth, all_in, flower_bloom               |
  | Eyesore                                                                                                    | 35    | female | glower, eyebite, breath, dreamwalk                      |
  | Cardiwing                                                                                                  | 35    | female | saber, kindling_flame, peregrine, ten_thousand_feathers |
  | Viviphyta                                                                                                  | 35    | male   | fester, infectious_bite, flower_armor, flower_bloom     |

- **B3** After a win: 1400 money, "Huh. You're a better trainer than I thought.", Billie walks over the bridge to (16,4) in about 6 seconds and is gone. `route6billie` is `yes`, and neither event comes again (output `win`).
- **B4** After a loss: no words of Billie. The player wakes at the last place. `route6billie` isn't set, and Billie comes again on the next visit, with the same words (output `loss`).

## Every event

Billie1, Billie2: B1 to B4.

## Looks like a fault upstream

None.

## Notes

- Not observed: the northern battle to its end, and a player who swims onto (3,9) or (3,10).

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_billie-route6/capture.py"
$R win; $R loss; $R walk 2 13 r; $R walk 4 8 l; $R choice agnite
```
