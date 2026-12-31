---
feature: House 3 of Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_house3.tmx
setup:
  map: spyder_candy_house3
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# House 3 of Candy Town

## Summary

A friend of fossils, and the way through to the garden.

"Output `cafe heal`" is what `capture.py cafe heal` of `baseline/map/spyder_candy_town` prints, and so on.

## Behavior

- **B1** Look: map.png. No music of its own: the town's goes on. 51 tiles, every step walked, no mismatch.
- **B2** (6,7), going down, leads to `spyder_candy_town` (2,7), facing down. The back door (3,1), going up, leads to (2,3), facing up: the only way to the gardener.
- **B3** Joanie at (1,5) trades: `baseline/event/candy-trades`.
- **B4** The egg on (4,5) to (4,7): `baseline/event/candy-garden`.

## Every event of the map

Go outside (2) B2, Egg B4, all others B3.

## Looks like a fault upstream

None of the room; see the event.

## Notes

None.

## Assets

- `mods/tuxemon/maps/spyder_candy_house3.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_house3 --verify
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py house3"
for m in map press doors; do $R $m; done
```
