---
feature: The art shop of Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_artshop.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_artshop
  tile: [6, 7]
  variables: artshop_billie, bought_bundle yes, so that no scene starts
  items: none, in the output sold the three paintings
  money: 1000
---

# The art shop of Cotton Town

## Summary

A gallery of 22x11 tiles that asks for a fee, with three paintings for sale. "Output `room`" is what `capture.py room` prints, and `sold` is the same for a player who has
all three paintings.

## Behavior

- **B1** The shop looks like map.png with the small paintings for sale, and like map-sold.png when all three are sold. The music is `music_cathedral_theme`.
- **B2** The steps the player may take are in walkability.json, each tried with a key (131 tiles). `artshop_billie`, `bought_bundle` and `barmaid_sell_bundle` change no tile
  (the folders artshop_billie and bought_bundle).
- **B3** The exits are (1,10) and (2,10), facing down, both to spyder_cotton_town (16,17), facing down. The door there arrives at (2,10), facing up.
- **B4** The fee, asked on (0,9), (1,9) and (2,9): `baseline/event/gallery-fee`.
- **B5** The people. The first four wander:

  | Who | Starts at | Says |
  |---|---|---|
  | Barmaid, `spyder_cottontown_barmaid` | (10,5) | sells: `baseline/event/buy-a-painting` |
  | Philis, `spyder_cottonartshop_philis` | (15,8) | "I must be getting nostalgic. I almost said" / ""Back in my day, things were better!"" |
  | Phoenix, `spyder_cottonartshop_phoenix` | (17,8) | "I used to enjoy coming here every weekend to look at the paintings." / "Now all the best ones have been sold and the tickets are too expensive." / "But my nanna wanted to come, so ..." |
  | Luvinia, `spyder_cottonartshop_luvinia` | (1,6) | "What do you think of the blue painting of a ship in the harbor?" / "It's in the impressionist style - that means it tries to capture how light looks and behaves." / "See the small red sun reflected along the waves of the water?" |
  | Carter, `spyder_cottonartshop_carter` | (4,9) left, stands | the three lines of the fee, without a question; from (4,8) down, (5,9) left, (4,10) up |

  Where they went in a minute is in the output `room`.
- **B6** The wall. A is pressed on the row y=4, facing up:

  | From | What |
  |---|---|
  | (3,4) | "The painting has been bought and donated back to the gallery by Billie!" (billie-1.png), always, also before Billie was there |
  | (7,4), (8,4) | Monsters' Eyes Meet, `p_one` at (7,2) |
  | (9,4), (10,4) | Starry, Starry, Starry Night, `p_two` at (9,2) |
  | (11,4), (12,4) | Trepidation, `p_three` at (11,2) |

  Sold ones are silent, and so are the pictures that take their place. No other picture answers (130 tiles, four directions).
- **B7** The big pictures that replace sold ones: `p_four` at (5,2) once the player has Monsters' Eyes Meet, `p_five` at (9,2) once the player has both others.
- **B8** Billie comes when the player steps on (3,4), (3,5) or (3,6): `baseline/event/billie-at-the-gallery`.

## Every event of the map

The tmx has 32.

| Event | Fact |
|---|---|
| Teleport to Cotton Town | B3 |
| Play Music | B1 |
| Make Barmaid, Granny, Goth, Florist, Shopkeeper; Granny Talk, Goth Talk, Florist Talk, Shopkeeper Talk | B5 |
| Player Bought Billie | B6 |
| Create Monster, Create Starry, Create Trepidation | B6 |
| Create Four, Create Five | B7 |
| Billie Visit | B8 |
| Pay Up, Afford Pay, Cannot Affort, No Pay | `baseline/event/gallery-fee` |
| Barmaid Sell Monsters, Starry, Trepidation, each with its "Op" (6) | `baseline/event/buy-a-painting` |
| Barmaid Sell Bundle Op, Barmaid Sell Bundle, Barmaid Sold Bundle, Barmaid Sold Nothing | `baseline/event/buy-a-painting` |

## Looks like a fault upstream

- **Every check of money here is always true**, see `baseline/event/buy-a-painting`. So "Cannot Affort" and "Barmaid Sold Nothing" never run.

## Notes

- The pictures are characters, made by `create_npc`.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_artshop.tmx. Ours: public/assets/maps/spyder_cotton_artshop.json and
public/assets/events/spyder_cotton_artshop.yaml.

## Reproduce

```bash
for s in room sold; do baseline/tools/run baseline/map/spyder_cotton_artshop/capture.py $s; done
W="baseline/tools/run baseline/tools/walkability.py spyder_cotton_artshop --verify"
O=baseline/map/spyder_cotton_artshop
$W; $W --var artshop_billie=yes --out $O/artshop_billie
$W --var bought_bundle=yes --var barmaid_sell_bundle=yes --out $O/bought_bundle
```
