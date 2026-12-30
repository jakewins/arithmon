---
feature: The six trainers of Route 4
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route4
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]], for the rest [[rockitten, 5]]
---

# The six trainers of Route 4

## Summary

Rosamund, Marshall and Beck must be fought on the way to Flower City (`baseline/map/spyder_route4`, B4). None gives an item.

"Output `beck win`" is what `capture.py beck win` prints, and so on.

## Behavior

- **B1** Places and words (outputs `win`; \*-before-1.png). The words after a win come once more with each later A.

  | Trainer   | Place                    | Before                                               | After a win                                    |
  | --------- | ------------------------ | ---------------------------------------------------- | ---------------------------------------------- |
  | Rosamund  | (12,30) down             | "Try to fight me and you'll get your just desserts!" | "Revenge is best served cold."                 |
  | Marshall  | (2,29) right             | "I'm working on a gigantic cannon!"                  | "It might need some work."                     |
  | Beck      | (3,20) right             | "Your serve!"                                        | "Game, set, match."                            |
  | Wulf      | (2,12) down              | "Ah, just collecting some medicinal supplements"     | "Ooh, I feel so emasculated!"                  |
  | Roger     | walks about from (12,20) | "We can learn a lot about strategy from tuxemon."    | "I could learn a lot about strategy from you!" |
  | Rincewind | walks about from (14,5)  | "Finally, a use for K9!"                             | "It wasn't that useful."                       |

- **B2** Teams and money (outputs `win`):

  | Trainer   | Must be fought | Team                                    | Money |
  | --------- | -------------- | --------------------------------------- | ----- |
  | Rosamund  | **yes**        | Foofle 18                               | 180   |
  | Marshall  | **yes**        | Puparmor 16, Puparmor 16                | 320   |
  | Beck      | **yes**        | Katapill 14, Tumbleworm 12, Spighter 12 | 380   |
  | Wulf      | no             | Cowpignon 14, Cowpignon 14, Shybulb 14  | 420   |
  | Roger     | no             | Rabbitosaur 16                          | 160   |
  | Rincewind | no             | K9 16, K9 16                            | 320   |

- **B3** Line of sight: the player steps on the tile, the trainer comes to the next tile and speaks (outputs `sight`):

  | Trainer          | Tiles                  |
  | ---------------- | ---------------------- |
  | Rosamund         | (12,31)                |
  | Marshall         | (3,29), (4,29), (5,29) |
  | Beck             | (4,20), (5,20)         |
  | Wulf             | (2,13), (2,14), (2,15) |
  | Roger, Rincewind | none, only A           |

- **B4** After a win no line of sight works any more, also after another map (outputs `win`). The trainer stays where they are.
- **B5** After a loss the player wakes at the last place, with all monsters healed and the same money. The trainer is back at their place, and the next battle has the same team (outputs `loss`, all six).
- **B6** In two minutes Roger stayed within (8..13,19..28) and Rincewind within (8..17,2..9) (outputs `roam`).

## Looks like a fault upstream

- Marshall on (3,29), Beck on (4,20): when the player steps onto the next tile, the trainer turns down and not to the player (marshall-sight-3.png). The same as in `baseline/battle/spyder_route3_zoolander`.

## Notes

- The inventory gives Marshall, Wulf, Rosamund and Beck twice their team, because it adds up two events, by A and by sight.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_route4_rosamund/capture.py"
for n in rosamund marshall beck wulf roger rincewind; do $R $n win; $R $n loss; done
$R rosamund sight 12 32 u; $R rosamund sight 11 31 r; $R marshall sight 6 29 l; $R marshall sight 4 28 d; $R marshall sight 3 28 d; $R marshall sight 5 28 d
$R beck sight 6 20 l; $R beck sight 4 19 d; $R wulf sight 2 16 u; $R wulf sight 3 13 l; $R wulf sight 3 14 l; $R roger roam; $R rincewind roam
```
