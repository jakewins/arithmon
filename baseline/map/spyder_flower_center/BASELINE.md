---
feature: The clinic (cathedral) in Flower City
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_center.tmx
  - mods/tuxemon/maps/spyder_flower_center.yaml
  - mods/tuxemon/maps/spyder_cathedral.yaml
setup:
  map: spyder_flower_city
  tile: [16, 17], then through the door
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5], [nut, 5]]
---

# The clinic in Flower City

## Summary

The same as the clinic in Leather Town: `baseline/map/spyder_leather_center`. Here are only what differs and what was tried again.

"Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The room looks like map.png, music `music_cathedral_theme`. 79 tiles (walkability.json, each step tried).
- **B2** The door outside is (16,15), arriving at (6,10). The exit (6,10) leads to spyder_flower_city (16,16), facing down.
- **B3** Entering stores spyder_flower_center (6,7) as the place to wake up (output `room`, "faint point").
- **B4** The nurse at (5,4) from (5,6), the sign from (1,3), the computer from (10,4). Nothing else answers to A.
- **B5** The nurse heals for money: one monster fainted and one hurt by 20 HP cost $119 of $500 (output `hurt 500`).
- **B6** After a defeat the player wakes at (6,7) with all monsters at 0 HP (wakes.png, output `loss`). The nurse asks twice then and heals, and the $75 she names are not taken. How this comes about:
  `baseline/event/heal-at-the-cathedral` and `baseline/event/whiteout`.

## Every event of the map

| Event        | Fact   |
| ------------ | ------ |
| Create Nurse | B3, B4 |
| Go Outside   | B2     |
| Route Music  | B1     |

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_flower_center/capture.py"
$R room; $R hurt 500; $R loss
```
