---
feature: The pet shop of Flower City, the room
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_petshop.tmx
  - mods/tuxemon/maps/spyder_flower_petshop.yaml
setup:
  map: spyder_flower_petshop
  tile: [9, 7]
  variables: driver default (`POST_INTRO`)
---

# The pet shop

## Summary

A room with two doors. Titus sells monsters: `baseline/ui/monster-shop`. Denzel, the keeper, gives a Vivipere: `baseline/event/vivipere-gift`.

"Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The room looks like map.png, music `music_cathedral_theme`. 61 tiles (walkability.json, each step tried).
- **B2** Doors:

  | From                        | To                                                                          |
  | --------------------------- | --------------------------------------------------------------------------- |
  | outside (10,27), going up   | (9,8)                                                                       |
  | (9,8), (10,8) going down    | spyder_flower_city (10,28), facing down                                     |
  | outside (8,25), going right | (1,6), facing right (output `back`)                                         |
  | (0,6) going left            | spyder_flower_city (7,25), facing left, in the pen (pen.png, output `back`) |

- **B3** Titus stands at (7,4). A from (7,6) facing up and from (9,4) facing left, over the counter.
- **B4** Denzel begins at (2,5) and **walks about in the whole room**, in one minute on 26 tiles, also in front of the counter and on the way to the back door (output `room`, "in a minute"). He can stand in the way for a while.
- **B5** Nothing else answers to A.

## Every event of the map

| Event                                                | Fact                           |
| ---------------------------------------------------- | ------------------------------ |
| Create Shop Assistant, Talk Shop Assistant1 and 2    | B3, `baseline/ui/monster-shop` |
| Create Shop Keeper                                   | B4                             |
| Talk Shop Keeper: First Time, Later Times, Check (7) | `baseline/event/vivipere-gift` |
| Teleport Outside, Teleport to Flower City            | B2                             |
| Route Music                                          | B1                             |

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_flower_petshop/capture.py"
$R room; $R back
```
