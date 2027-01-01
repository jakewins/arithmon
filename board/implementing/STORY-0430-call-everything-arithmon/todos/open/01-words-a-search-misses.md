# Todo: words that a search for "tux" misses or that are easy to break

Line numbers and counts are for commit `c448aa78`, before any change.

## Not found by a search

- `37707_flower_missing` in `public/assets/l10n/en_US.po`: "He@l1ng aLL Tu+em0n.,." (a broken text, on purpose). Should be "aLL Ari+hm0n.,.". No map or event uses the 37707 texts now, so no player sees it.

## Drawn by code, not in `en_US.po`

Seen on the screen in a browser. All come from a string in `src/game`:

| Screen | Text now | File | Should be |
|---|---|---|---|
| Pause menu | TUXEPEDIA, TUXEMON | `scenes/PauseMenuScene.ts:78,81` | ARITHPEDIA, ARITHMON |
| Battle menu | TUXEMON | `scenes/CombatScene.ts:78`, and the two `case "TUXEMON"` at 586 and 649, which compare with the label | ARITHMON in all three |
| Daycare, title | Tuxemon in Daycare | `ui/daycarePage.ts:82` | Arithmon in Daycare |
| Daycare, choice | Leave Tuxemon | `scenes/DaycareScene.ts:16` | Leave Arithmon |
| Bag, item that cannot be used | cannot be used on any of your Tuxemon right now. | `item/use.ts:71` | Arithmon |

`qa/screens.ts` opens the menu by its label ("TUXEMON", "TUXEPEDIA"), so it stops after the change unless it changes too.

## "a" before the word

35 places in `en_US.po` have "a tuxemon" or "A tuxemon", 19 of them in texts that the game uses. None is split over two lines of the file, and no code builds "a" + name. `spyder_routea_connie2` begins with a capital: "A tuxemon battle" becomes "An arithmon battle".
