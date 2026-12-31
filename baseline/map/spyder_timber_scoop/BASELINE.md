---
feature: The Scoop shop of Timber Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_scoop.tmx
  - mods/tuxemon/db/economy/spyder_scoops.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_scoop
  tile: [5, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The Scoop shop of Timber Town

## Summary

A shop of 13x11 tiles with one counter and nobody else. "Output `press`" is what `capture.py scoop press` of `baseline/map/spyder_timber_center` prints.

## Behavior

- **B1** The room looks like map.png, music `music_cathedral_theme`. 68 tiles (walkability.json, every step walked).
- **B2** The exits (5,10) and (6,10), going down, both lead to spyder_timber_town (14,12), facing down. The door there arrives at (5,10), facing up.
- **B3** The assistant stands at (1,6), facing right. A from (3,6) facing left, or from (1,8) facing up, over the counter: "Welcome!", then BUY (output `shop`). They turn to the side that was used. Nothing else answers A.
- **B4** For sale, without limit (buy.png; the list is in the order of the alphabet):

  | Item                                         | Price |
  | -------------------------------------------- | ----- |
  | Cureall                                      | $250  |
  | Diurnal Tuxeball, for who came in by day     | $300  |
  | Grand Tuxeball                               | $250  |
  | Majestic Tuxeball                            | $400  |
  | Mega Potion                                  | $200  |
  | Nocturnal Tuxeball, for who came in at night | $300  |
  | Revive                                       | $100  |
  | Super Potion                                 | $50   |

  The two balls are explained in `baseline/ui/shop` B19 (outputs `shop`, `shop night`).

## Every event of the map

| Event                            | Fact   |
| -------------------------------- | ------ |
| Teleport to Timber City          | B2     |
| Create Shopkeeper, Open Shop (2) | B3, B4 |
| Route Music                      | B1     |

## Notes

- There is no plain Tuxeball or Potion here. Buying itself: `baseline/ui/shop`.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_scoop --verify
R="baseline/tools/run baseline/map/spyder_timber_center/capture.py scoop"
$R map; $R press; $R shop; $R shop night
```
