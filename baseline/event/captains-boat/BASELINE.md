---
feature: The captain's boat between five towns
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/maps/spyder_leather_town.tmx
  - mods/tuxemon/maps/spyder_flower_city.tmx
  - mods/tuxemon/maps/spyder_timber_town.tmx
  - mods/tuxemon/maps/spyder_candy_port.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: each of the five
  tile: where the boat lands, see B4
  variables: driver default (`POST_INTRO`), with `captainreturns:yes`
  party: [[rockitten, 60]]
---

# The captain's boat

## Summary

Once the captain is back (`baseline/event/lost-captain`), they stand on a landing in each of five towns and take the player to any other, free and as often as the player likes. Timber Town and Candy Port are on the list after the player was there on foot.

"Output `trip`" is what `capture.py trip` prints for each town, and so on.

## Behavior

- **B1** The captain says "Ahoy there! Where would you like to go?", then a list opens with the cursor on the first line (menu.png; output `menu`):

  | Player has seen               | List                                       |
  | ----------------------------- | ------------------------------------------ |
  | neither                       | PAPER, LEATHER, FLOWER                     |
  | Timber Town (`seentimber`)    | PAPER, LEATHER, FLOWER, TIMBER             |
  | also Candy Town (`seencandy`) | PAPER, LEATHER, FLOWER, TIMBER, CANDY PORT |

  The list is the same in each town, and **the town where the player stands is on it too**.

- **B2** Cancel closes the list. Nothing is set, and the player is free on the same tile, in all five towns.
- **B3** A choice sets `rivergoto`, the screen goes dark and the player stands on the landing after about 2.5 seconds (151 frames). `rivergoto` is `nothing` then. No picture of a boat, no price, no sound.
- **B4** All 25 pairs were taken, with five towns as start and as end. The player always arrives at the tile of this table, and can go on foot from there to the rest of the town (output `trip`):

  | Town        | Arrives at, facing | Captain at, facing | Captain answers from                          |
  | ----------- | ------------------ | ------------------ | --------------------------------------------- |
  | Paper Town  | (4,13) up          | (4,14) up          | (4,13); also (3,14) and (5,14) can be reached |
  | Leather     | (17,19) right      | (15,19) right      | (16,19)                                       |
  | Flower City | (17,30) up         | (17,31) up         | (17,30)                                       |
  | Timber Town | (8,21) up          | (8,22) up          | (8,21), arrive-timber_town.png                |
  | Candy Port  | (37,13) down       | (37,8) left        | (37,9), (37,7), (36,8)                        |

  In Candy Port the player lands at the far end of the pier, looking at the water, and the captain is out of the picture behind them (arrive-candy_port.png). In the others the captain stands beside the player.

- **B5** A choice of the own town makes the screen dark too, and puts the player on the landing again (output `trip`).
- **B6** Mashed confirm keys take the first line: the player ends in **Paper Town**, from every town (output `again`). The way back is the same captain.
- **B7** In Candy Port the captain says nothing without `seencandy` (output `menu`). That can't be seen in play: the port is reached on foot only from Candy Town, which sets it on arrival.
- **B8** `seencandy` is set as soon as the player is anywhere in Candy Town. `seentimber` is set on certain tiles of Timber Town only: `baseline/map/spyder_timber_town`.

## Looks like a fault upstream

- **With `seencandy` but not `seentimber` the captain asks twice** in Paper Town, Leather Town, Flower City and Timber Town: first the list of five, and after a cancel the list of three. In Timber Town also with neither of the two: first four, then three (output `menu`).
- In Timber Town the events for the lists don't exclude each other in the same way as elsewhere: "Talk Captain - Timber" doesn't ask for `seentimber`.

## Notes

- The variables were set by the script. The first call of the captain by the story is in `baseline/event/lost-captain`.

## Assets

- No picture of a boat exists. The captain is `spyder_captain`.

## Reproduce

```bash
R="baseline/tools/run baseline/event/captains-boat/capture.py"
for town in paper_town leather_town flower_city timber_town candy_port; do $R menu $town; $R trip $town; $R again $town; done
```
