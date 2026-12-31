---
feature: Tru, Rebel and Bowie of Nimrod
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_bottom.tmx
  - mods/tuxemon/maps/spyder_flower_city.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_bottom
  tile: [2, 19]
  facing: up
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 80], [nut, 80]], for the loss [[rockitten, 5]]
---

# Tru, Rebel and Bowie of Nimrod

## Summary

The three fights of the ground floor. **The win over Tru opens the way to Route 5.** Tru fights a second time much later, in the Dragon's Cave.

"Output `win tru`" is what `capture.py win tru` prints, and so on.

## Behavior

- **B1** Each fights when spoken to from any side, or when the player steps onto a tile of their sight; then the player stands still and walks up to them (outputs `win`, `talk`):

  | Who   | Stands  | Sees             | Team                                                            | Money  |
  | ----- | ------- | ---------------- | --------------------------------------------------------------- | ------ |
  | Rebel | (12,15) | (13,15), (14,15) | Grimachin 25                                                    | $250   |
  | Bowie | (1,15)  | (1,16), (1,17)   | Tigrock 35, Embazook 35                                         | $700   |
  | Tru   | (1,18)  | (2,18), (3,18)   | Grimachin 20, Tigrock 25, Komodraw 25, Sharpfin 25, Embazook 25 | $1,200 |

- **B2** Texts:

  | Who   | Before                                                                                                                                                      | After a win                                                                                                                                                                                                                     |
  | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Rebel | "Did the Cathedral send you for that new shipment of ... No? Oh."                                                                                           | "The shipment I was asking about was full of... um ... teddybears."                                                                                                                                                             |
  | Bowie | "Our law enforcement would be a lot easier with some military hardware, friend. ... Who are you?"                                                           | "That military hardware question was hypothetical, okay?"                                                                                                                                                                       |
  | Tru   | "My weapons have won wars and subdued revolts in every corner of the world, and you think you have a chance against me?" (tru-before-1.png, tru-battle.png) | "Guard, retrieve the prototypes in the testing room. At least we can salvage something!" / "If those imbeciles in Shaft hadn't lost my dragon, beating you would have been a piece of cake." (tru-after-1.png, tru-after-2.png) |

- **B3** After a win nobody fights again, by sight or when spoken to; they say the text after a win (Tru the second one only). Nobody heals.
- **B4** After the win over Tru (output `guard`), while the player is already free, the guard Jake walks from (7,19) by (5,18), (3,18) and (0,19) to (0,17) and is gone for good. The player can walk from the office to the hall over (7,19). In Flower City the two barriers at (6,16) and (7,16) are gone.
- **B5** What opens all this is the number of wins over Tru, **at least one** (`battle_outcome_count player,won,spyder_nimrod_tru,1`). The second win, much later in the Dragon's Cave, changes nothing here or in Flower City (seen with one and with two wins noted by hand).
- **B6** After a loss to Tru there are no words; the player wakes at the last place with the same money (output `lose tru`). The way back is the whole way, front door, middle, top, middle, office, but those beaten stay beaten.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_nimrod_tru/capture.py"
for n in rebel bowie tru; do $R win $n; done
$R lose tru; $R guard; $R talk rebel 12 17; $R talk bowie 2 15; $R talk tru 1 19
```
