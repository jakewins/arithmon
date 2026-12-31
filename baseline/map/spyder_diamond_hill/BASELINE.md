---
feature: Diamond Hill
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_diamond_hill.yaml
setup:
  map: spyder_diamond_hill
  tile: [18, 54]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# Diamond Hill

## Summary

A map of 20x60 tiles west of Candy Port, of which only the shore can be reached. Nobody is here, and there is nothing to find.

"Output `hill route`" is what `capture.py hill route` of `baseline/map/spyder_candy_port` prints, and so on.

## Behavior

- **B1** Look: map.png, music `music_the_wild_places`.
- **B2** Walkability: 16 tiles on foot, every step walked, no mismatch; 59 with the water (output `hill route`, computed). The hill itself can't be reached.
- **B3** (19,51) and (19,52), going right, lead to `spyder_candy_port` (0,11) and (0,12), facing right. (19,53) to (19,57), in water, lead to (0,15) (from source).
- **B4** Nothing answers to A (output `hill press`). There are no wild monsters on land.

## Every event of the map

Music B1, Teleport to Candy Port1, 2 and 3 B3.

## Looks like a fault upstream

None: the map is unfinished.

## Notes

None.

## Assets

- `mods/tuxemon/maps/spyder_diamond_hill.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_diamond_hill --verify
R="baseline/tools/run baseline/map/spyder_candy_port/capture.py hill"
for m in map press doors route; do $R $m; done
```
