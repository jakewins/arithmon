---
feature: House 2 of Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_house2.tmx
setup:
  map: spyder_candy_house2
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# House 2 of Candy Town

## Summary

A professor who trades, and a captain with a book.

"Output `cafe heal`" is what `capture.py cafe heal` of `baseline/map/spyder_candy_town` prints, and so on.

## Behavior

- **B1** Look: map.png. No music of its own: the town's goes on. 43 tiles, every step walked, no mismatch.
- **B2** (6,7), going down, leads to `spyder_candy_town` (2,25), facing down.
- **B3** Indiana at (4,2) trades: `baseline/event/candy-trades`.
- **B4** Barney at (8,4) says each time (text from source): "I'm writing a book about my journey to the Archipelago. It is composed of nine volcanic islands. About 1,400 km (870 mi) west of Paper Town, about 1,500 km (930 mi) north west of Candy Town."

## Every event of the map

Go Outside B2, Create NPCs and Captain B4, all others B3.

## Looks like a fault upstream

None of the room; see the event.

## Notes

None.

## Assets

- `mods/tuxemon/maps/spyder_candy_house2.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_house2 --verify
R="baseline/tools/run baseline/map/spyder_candy_town/capture.py house2"
for m in map press doors; do $R $m; done
```
