---
feature: Billie at the cure
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
setup:
  map: spyder_candy_hospital3
  tile: [5, 7]
  variables: driver default (`POST_INTRO`), billie_choice budaye
  items: aardant 1
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]; all ill
---

# Billie at the cure

## Summary

Billie comes as soon as the cure is taken and fights with four monsters of level 40. Afterwards Billie understands that the cure was simple. The battle comes once, won or lost.

Pictures and outputs `cure …`: `baseline/map/spyder_candy_hospital3`.

## Behavior

- **B1** After the text of the table Billie appears at (4,12) and walks to (5,8), 0.7 seconds. The player is not locked and can walk in that time, but not far. Tried from above, from the side, and in Billie's way: Billie stops at (5,9) then, and all goes on (outputs `cure won up`, `down`, `side`, `leave`, `block`).
- **B2** "Red, your meddling has become too much! Just let the authorities do their jobs!" (cure-up-3.png)
- **B3** The team, all level 40 (battle.png):

  | Monster                            | HP  | Techniques                                                |
  | ---------------------------------- | --- | --------------------------------------------------------- |
  | `billie_choice`, here Budaye, male | 203 | stabilo, overgrowth, all_in, flower_bloom                 |
  | Cardinale, female                  | 191 | kindling_flame, peregrine, ten_thousand_feathers, berserk |
  | Eyesore, female                    | 283 | glower, eyebite, breath, dreamwalk                        |
  | Viviphyta, male                    | 288 | fester, infectious_bite, flower_armor, flower_bloom       |

- **B4** Won: 1600 money. "Wait ... your tuxemon aren't sick!" / "..." / "It was that simple?" / "Then why did the Enforcers take our tuxemon instead of just curing them? ..." (after-won-1.png, after-won-4.png). Then the party is immune and the player is free.
- **B5** Billie stays there, has nothing more to say, and is gone when the map loads again (billie-stays.png). There is a way around Billie from every tile at the table.
- **B6** Lost: no words. The player wakes in the clinic downstairs, (6,7), with the party immune, `hospitalcure:yes` and the same money. **The battle does not come again.**
- **B7** There is no way around the battle for a player who wants the cure.

## Looks like a fault upstream

- B6: `hospitalcure` is set before the battle, so Billie's words, in which the story turns, are lost with the battle.

## Reproduce

`baseline/map/spyder_candy_hospital3`, the lines with `cure`.
