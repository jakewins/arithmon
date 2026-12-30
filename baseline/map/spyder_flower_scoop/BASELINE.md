---
feature: The Scoop of Flower City
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_scoop.tmx
  - mods/tuxemon/maps/spyder_flower_scoop.yaml
  - mods/tuxemon/db/economy/spyder_scoops.yaml
setup:
  map: spyder_flower_scoop
  tile: [6, 9]
  variables: driver default, `ocaptain: done`
  money: 20000
---

# The Scoop of Flower City

## Summary

A shop with one counter. The first steps to the counter start the assistant's story: `baseline/event/captain-flashback`.

"Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The shop looks like map.png, music `music_cathedral_theme`. 68 tiles (walkability.json, each step tried). The way behind the counter that the Scoop of Leather Town has is not there.
- **B2** The door outside is (25,23), arriving at (5,10). The exits (5,10) and (6,10) lead to spyder_flower_city (25,24), facing down.
- **B3** The assistant stands at (1,6), facing right. A from (3,6) facing left, or from (1,8) facing up: "Welcome!" (welcome-1.png), then the menu with BUY (shop-left.png).
- **B4** It sells without a limit, in this order (list-left.png, output `shop`):

  | Item            | Price |
  | --------------- | ----- |
  | Cureall         | $250  |
  | Grand Tuxeball  | $250  |
  | Lavish Tuxeball | $200  |
  | Mega Potion     | $200  |
  | Revive          | $100  |
  | Super Potion    | $50   |

- **B5** Nothing else answers to A (68 tiles, four directions).

## Every event of the map

| Event                                       | Fact                               |
| ------------------------------------------- | ---------------------------------- |
| Create Shopkeeper, Open Shop 1, Open Shop 2 | B3, B4                             |
| Teleport to Flower City                     | B2                                 |
| Route Music                                 | B1                                 |
| Trigger Flashback, Flashback                | `baseline/event/captain-flashback` |

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_flower_scoop/capture.py"
$R room; $R shop 3 6 left
```
