---
feature: The Scoop in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_scoop.tmx
  - mods/tuxemon/db/economy/spyder_scoops.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_scoop
  tile: [6, 9]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  money: 20000, empty bag
---

# The Scoop in Leather Town

## Summary

A shop of 13x11 tiles with one counter. "Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The shop looks like map.png. The music is `music_cathedral_theme`.
- **B2** The steps the player may take are in walkability.json (110 tiles in reach.json, each step tried with a key). See the fault below.
- **B3** The exits are (5,10) and (6,10), facing down, both to spyder_leather_town (15,10), facing down. The door there arrives at
  (5,10), facing up.
- **B4** One person, `spyder_shopassistant` at (1,6), facing right. A over the counter from (3,6) facing left, or from (1,8) facing up,
  then turning down. "Welcome!" (welcome-1.png), then the shop.
- **B5** It sells, without a limit (output `shop`, list-left.png). The list is in this order:

  | Item | Price |
  |---|---|
  | Cureall | $250 |
  | Lavish Tuxeball | $200 |
  | Noble Tuxeball | $150 |
  | Revive | $100 |
  | Super Potion | $50 |

- **B6** The menu before it has BUY alone for a player with an empty bag (shop-left.png).
- **B7** Nothing else answers A: the shelves are silent (109 tiles, four directions).

## Every event of the map

The tmx has 5.

| Event | Fact |
|---|---|
| Teleport to Leather Town | B3 |
| Route Music | B1 |
| Open Shop (2) | B4, B5 |
| Create Shopkeeper | B4 |

## Looks like a fault upstream

- **The player can walk up the wall and behind the counter.** Nothing blocks the wall above the shelves, y 0 to 2, and the gap
  between the shelves at x=10 leads up there. From there the way goes on to the assistant's own side of the counter
  (wall-0.png, wall-1.png, output `wall`). A does nothing there. The barrels at y=9 can be walked on too. The Scoop of
  Cotton Town has none of this.

## Notes

- Buying and selling themselves were not tried here.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_leather_scoop/capture.py"
$R room; $R wall; $R shop 3 6 left; $R shop 1 8 up
```
