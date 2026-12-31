---
feature: Goliath and the five other trainers of Route 5
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route5.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route5
  tile: [37, 9]
  facing: left
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 80], [nut, 80]], for a loss [[rockitten, 5]]
---

# Goliath and the five other trainers of Route 5

## Summary

Goliath, with one Spighter of level 35, stops the player on the first step out of Flower City. The five others stand between the graves with monsters of level 16 to 24, and all of them can be avoided.

"Output `win sara`" is what `capture.py win sara` prints, and so on.

## Behavior

- **B1** Teams, once each, and money (outputs `win`):

  | Who       | Fights when              | Team                             | Money |
  | --------- | ------------------------ | -------------------------------- | ----- |
  | Goliath   | on (38,9)                | Spighter 35                      | $350  |
  | Sara      | on (24,8), or spoken to  | Capiti 20                        | $200  |
  | Edith     | on (19,15), or spoken to | Aardart 20                       | $200  |
  | Cleo      | on (20,6), or spoken to  | Memnomnom 20, Memnomnom 20       | $400  |
  | Tryphaena | on (18,6), or spoken to  | Miaownolith 24, Criniotherme 22  | $460  |
  | Hunter    | spoken to only           | Elowind 18, Elofly 16, Elofly 16 | $500  |

  Sara, Edith, Cleo and Tryphaena see only the one tile in front of them, and don't walk.

- **B2** Texts:

  | Who       | Before                                                                                   | After a win                                                              |
  | --------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
  | Goliath   | "Hey, aren't you that meddlesome kid from the Wayfarer Inn?" (goliath-1.png)             | "Quit ruining our plans!" (goliath-after-1.png)                          |
  | Sara      | "My Capiti looks cute and all, but I can't wait until it grows into an adult!"           | "Oh well, not today!"                                                    |
  | Edith     | "Woohoo! Our millionth ant! ... Uhm, I didn't think anyone would hear that."             | "Let's see if you're so cocky after Aardart eats her two-millionth ant!" |
  | Cleo      | "Mother says you can trace our bloodline back to the kings who once ruled this country." | "Oh ancestors, I've failed you!"                                         |
  | Tryphaena | "You know, we're descended from ... You've already heard it? Oh."                        | "Well, might makes right."                                               |
  | Hunter    | "It takes a lot to hold a team together."                                                | "We'll be back."                                                         |

- **B3** **Goliath** (output `goliath`, with real keys through the door): the player arrives on (39,9) and is free, so they can still turn back. On (38,9) they stop. Goliath walks from (35,5) by (35,8) to (36,9), two tiles away, and speaks. Then the battle (goliath-battle.png).
  **With the arrow held** the player does not stop: they walk past to (30,9). Goliath waits on (35,7) while the player crosses, then goes on to (36,9), and speaks and fights from there (output `held`).
- **B4** After the win and the text Goliath walks to (35,4) and is gone for good. The player stays on (38,9), can go on, and nobody stops them on the next visit. Someone who walks at once after the text isn't held up (output `goliath side`).
- **B5** After a loss to Goliath, or Sara, there are no words; the player wakes at the last place with the same money (outputs `lose`). Goliath stands at (35,5) again. **The free nurse is behind Goliath**: before the win one has to heal in the city.
- **B6** After a win none of the five fights again, by sight or when spoken to; they stay and say the text after a win.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_route5_goliath/capture.py"
$R list; $R goliath; $R goliath side; $R held
for n in goliath sara edith cleo tryphaena hunter; do $R win $n; done; $R lose goliath; $R lose sara
```
