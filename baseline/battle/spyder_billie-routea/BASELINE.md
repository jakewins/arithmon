---
feature: Billie on Route A
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routea.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_routea
  tile: [16, 19]
  facing: up
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60]], for the rest [[rockitten, 5]]
---

# Billie on Route A

## Summary

Billie's fourth fight, on the only way to the mansion. It can't be avoided, and it is the hardest on Route A: four monsters.

"Output `win`" is what `capture.py win` prints, and so on.

## Behavior

- **B1** Starts on stepping onto (16,18) or (17,18), once, until it is won. Tried on both.
- **B2** The controls are locked. Billie appears at (16,11) and walks down to the tile above the player, 1.6 seconds to (16,17). Billie faces down (before-1.png). The player keeps facing the way they walked.
- **B3** "Hey cheapskate! We bought a little surprise for you from the store.", then the battle (menu.png):

  | Monster                                                                                                      | Level |        |
  | ------------------------------------------------------------------------------------------------------------ | ----- | ------ |
  | what Billie took at the start (`billie_choice`), here Budaye; with `foxfire` it is Foxfire (output `choice`) | 20    | male   |
  | Cardiwing                                                                                                    | 17    | female |
  | Eyesore                                                                                                      | 17    | female |
  | Viviphyta, the surprise                                                                                      | 17    | male   |

- **B4** After a win: $710, "It didn't work this time ... but at least we didn't fish it out of the trash!" (after-1.png), Billie walks past the player down to (17,25) and is gone. `routeabillie` is `yes`, and the tiles do nothing any more (output `win`).
- **B5** After a loss: no words of Billie. The player wakes at the last place, with the same money. `routeabillie` is not set, and Billie comes again on the next visit, with the same words (output `loss`).

## Notes

- Billie earlier: `baseline/battle/spyder_billie-route4`.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_billie-routea/capture.py"
$R win; $R loss; $R walk 17 19 u; $R choice foxfire
```
