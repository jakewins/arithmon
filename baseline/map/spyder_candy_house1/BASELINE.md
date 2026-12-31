---
feature: House 1 of Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_house1.tmx
setup:
  map: spyder_candy_house1
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# House 1 of Candy Town

## Summary

A painter who is never happy, and Tillie, who buys paintings.

"Output `cafe heal`" is what `capture.py cafe heal` of `baseline/map/spyder_candy_town` prints, and so on.

## Behavior

- **B1** Look: map.png. No music of its own: the town's goes on. 55 tiles, every step walked, no mismatch.
- **B2** (5,7), (6,7) and (7,7), going down, lead to `spyder_candy_town` (4,31), facing down.
- **B3** Sawyer at (3,5), facing up, and Tillie at (8,5): `baseline/event/sell-the-paintings`.
- **B4** The TV (1,1), from (1,2), shows a newspaper clipping: "The famous art critic has put away his poison pen and picked up the paint brush. After years of tearing down artists, can he do any better himself?" (text from source, the answer from output `house1 press`).

## Every event of the map

Go outside B2, TV B4, all others B3.

## Looks like a fault upstream

None of the room; see the event.

## Notes

None.

## Assets

- `mods/tuxemon/maps/spyder_candy_house1.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_house1 --verify
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py house1"
for m in map press doors; do $R $m; done
```
