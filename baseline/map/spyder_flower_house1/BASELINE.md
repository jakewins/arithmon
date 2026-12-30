---
feature: The house of Willie and Jonette in Flower City
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_house1.tmx
  - mods/tuxemon/maps/spyder_flower_house1.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_house1
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
---

# House 1

## Summary

Two people who stand still, and a TV. "Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The house looks like map.png, music `music_cathedral_theme`. 43 tiles (walkability.json, each step tried).
- **B2** The door outside is (15,21), arriving at (6,7). The exit (6,7) leads to spyder_flower_city (15,22), facing down.
- **B3** They turn to the player and say the same each time (output `talk`):

  | Who                        | From                                       | Text                                                                                   |
  | -------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- |
  | Willie (1,5), facing right | above, left, below                         | "The five Pillars are the only big companies in this region. They have a lot of sway." |
  | Jonette (8,5), facing left | above, right, below                        | "Scoop has managed to cut the price of beef yet again! I don't know how they do it."   |
  | the TV (5..6,2)            | (5,3), (6,3) facing up, (4,2) facing right | "Two mons are having a fight. "I'm not your friend, Budaye", one says." (tv-1.png)     |

- **B4** Nothing else answers to A.

## Every event of the map

| Event                                   | Fact   |
| --------------------------------------- | ------ |
| Create and Talk Firefighter, Granny; TV | B3     |
| Teleport to Flower City, Route Music    | B2, B1 |

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_flower_house1/capture.py"
$R room; $R talk
```
