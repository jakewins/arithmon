---
feature: The eight trainers of Route A who fight by sight
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routea.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_routea
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]], for the losses [[rockitten, 5]]
---

# The eight trainers of Route A

## Summary

Doris, Dagger, Koan, Lexi, Lotu, Connie, Joe and Rosy fight when the player steps into their sight. **Koan and Rosy can't be avoided.**

"Output `koan win`" is what `capture.py koan win` prints, and so on.

## Behavior

- **B1** Who, where, with what, and the money for a win (outputs `win`):

  | Trainer  | Stands at    | Sees               | Team                     | Money |
  | -------- | ------------ | ------------------ | ------------------------ | ----- |
  | **Koan** | (2,37) right | (3..5,37)          | Shybulb 12, Budaye 12    | $240  |
  | **Rosy** | (11,17) down | (11,18..19)        | Shammer 16               | $160  |
  | Doris    | (10,22) left | (10,21) and (4,22) | Shybulb 12, Trapsnap 14  | $260  |
  | Dagger   | (2,22) down  | (2,23..25)         | Cardiwing 16             | $160  |
  | Lexi     | (2,30) down  | (2,31..32)         | Vamporm 14, Katapill 14  | $280  |
  | Lotu     | (14,31) up   | (14,30)            | Narcileaf 14, Tarpeur 14 | $280  |
  | Connie   | (12,26) down | (12,27)            | Sharpfin 14, Bigfin 14   | $280  |
  | Joe      | (12,34) left | (9..11,34)         | Katapill 16              | $160  |

- **B2** Stepping onto such a tile, from any side, locks the controls. The trainer walks up to the player (1 tile in half a second), turns to them and speaks, then the battle starts. The player keeps looking the way they went
  (outputs `sight`, all but Rosy's (11,19), Koan's (5,37), which are in `win`). Doris comes all the way from (10,22) to (5,22) for (4,22) (doris-sight-4.png).
- **B3** What they say:

  | Trainer | Before                                                                         | After a win                                                       |
  | ------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
  | Koan    | "Flower City is cold but I like where I'm living."                             | "What can I possibly say?"                                        |
  | Rosy    | "I came here to play with my Shammer, but he's just lazing around in the sun." | "That perked him up, thank you!"                                  |
  | Doris   | "I love the color of the leaves this time of year."                            | "Thank you. It's always a pleasure to battle someone new."        |
  | Dagger  | "Someone said you were asking after me."                                       | "No one said you were asking after me. I'm just a blaggard."      |
  | Lexi    | "There's some great tuxemon on this route!"                                    | "I simply love bugs, don't you?"                                  |
  | Lotu    | "You younglings, always in such a rush to experience the world."               | "Leave time to stop and smell the flowers every once in a while." |
  | Connie  | "A morning run's just the thing to clear the head."                            | "A tuxemon battle, that's the tonic!"                             |
  | Joe     | "I got my report card from school yesterday."                                  | "'Needs improvement.' Where have I heard that before?"            |

- **B4** After a win the text comes at once, and again each time the player speaks to them. Their sight does nothing any more. They stay where they walked to until the player leaves the map, then they are back at their place (outputs `win`).
- **B5** Speaking to them from beside or behind before the battle does nothing: tried with Rosy from (10,17) and Connie from (13,26) (outputs `side`). The others have no event for it either (from source).
- **B6** After a loss the player wakes at the last place, with all monsters healed and the same money. The trainer is back at their place, and the next battle has the same team (outputs `loss`, all eight).

## Notes

- The techniques of each monster are in the outputs `win` ("foe").

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_routea_doris/capture.py"
for n in koan rosy doris dagger lexi lotu connie joe; do $R $n win; $R $n loss; done
$R doris sight 10 20 d; $R doris sight 4 21 d; $R dagger sight 2 26 u; $R dagger sight 3 24 l; $R dagger sight 3 23 l; $R koan sight 4 38 u; $R koan sight 3 38 u
$R lexi sight 2 33 u; $R lexi sight 3 31 l; $R lotu sight 14 29 d; $R connie sight 12 28 u; $R joe sight 8 34 r; $R joe sight 10 33 d; $R joe sight 11 33 d
$R rosy sight 12 18 l; $R rosy side 0; $R connie side 0
```
