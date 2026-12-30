---
feature: Billie on Route 4
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route4
  tile: [4, 7]
  facing: up
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40]], for the rest [[rockitten, 5]]
---

# Billie on Route 4

## Summary

Billie's third fight, on the only way to Flower City. It can't be avoided.

"Output `win`" is what `capture.py win` prints, and so on.

## Behavior

- **B1** Starts on stepping onto (2..5,6), once, until it is won. The controls are locked. Tried on all four.
- **B2** Billie appears at (0,4) and walks to the player, 1.3 seconds to (4,6). Billie looks at the player (before-1.png). The player keeps facing the way they walked.
- **B3** "I've got all the latest gear and the best tuxemon. What have you got?", then the battle (menu.png):

  | Monster                                                      | Level |        |
  | ------------------------------------------------------------ | ----- | ------ |
  | what Billie took at the start (`billie_choice`), here Budaye | 18    | male   |
  | Cardiwing                                                    | 16    | female |
  | Eyesore                                                      | 16    | male   |

- **B4** After a win: 500 money, "I guess money can't buy everything, after all." (after-1.png), Billie walks back to (0,4) and is gone. `route4billie` is `yes`, and the tiles do nothing any more (output `win`).
- **B5** After a loss: no words of Billie. The player wakes at the last place, with the same money. `route4billie` is not set, and Billie comes again on the next visit, with the same words (output `loss`).

## Looks like a fault upstream

- Two actions name `spyder_spyder_billie`, who doesn't exist ("not found" in the outputs). They should turn the player and Billie to each other. So the player may look away from Billie.
- Eyesore is set to female and then to male; probably one was meant for the first monster.

## Notes

- Billie earlier: `baseline/battle/first_fight_billie`, `baseline/battle/spyder_billie-route2`.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_billie-route4/capture.py"
$R win; $R loss; $R walk 2 7 u; $R walk 3 7 u; $R walk 5 7 u
```
