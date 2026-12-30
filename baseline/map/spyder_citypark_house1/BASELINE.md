---
feature: The house of the Achievement Maniac in the City Park
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_citypark_house1.tmx
setup:
  map: spyder_citypark (36,4), one step from the door
  variables: driver default (`POST_INTRO`)
---

# The house of the Achievement Maniac in the City Park

## Summary

A room of 10x8 with one man who walks about. What he says and gives: `baseline/event/achievement-maniac`.

## Behavior

- **B1** Look: map.png.
- **B2** Walls and furniture close rows 0 and 1, (1..8,2) and (9,2..3). 50 tiles can be reached; every step between them was
  walked (walkability.json, reach.json).
- **B3** Door: spyder_citypark (36,3), going up, leads to (6,7), facing up. Going down from (6,7) leads to (36,4), facing down (output).
- **B4** The map has no music of its own: `music_city_park` goes on, inside and out again (output).
- **B5** The maniac stands at (3,5) at first and wanders. In one minute he was on 26 tiles, from x 0 to 7 (output). He can stand in the
  player's way for a moment.
- **B6** Nothing else answers. With the maniac away, A was pressed from all 50 tiles in all four directions, also at the computer, the
  shelves, the lamp, the bed and the blue stool: no text (output).

## Every event of the map

| Event                                        | Does                                |
| -------------------------------------------- | ----------------------------------- |
| Create Maniac                                | puts him at (3,5), wandering (B5)   |
| Go outside (6,7)                             | the door (B3)                       |
| Talk Maniac1, Transfer Missions, No Missions | `baseline/event/achievement-maniac` |

## Looks like a fault upstream

Nothing on the map itself.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_citypark_house1/capture.py
baseline/tools/run baseline/tools/walkability.py spyder_citypark_house1 --verify
```
