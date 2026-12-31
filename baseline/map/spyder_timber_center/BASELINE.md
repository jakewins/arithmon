---
feature: The clinic of Timber Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_center.tmx
  - mods/tuxemon/maps/spyder_timber_center.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_center
  tile: [6, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The clinic of Timber Town

## Summary

The same as the clinics of Leather Town and Flower City: `baseline/map/spyder_leather_center`. Here are only what differs and what was tried again.

"Output `map`" is what `capture.py center map` prints.

## Behavior

- **B1** The room looks like map.png, music `music_cathedral_theme`. 79 tiles (walkability.json, every step walked).
- **B2** The door outside is (8,6), arriving at (6,10). The exit (6,10), going down, leads to spyder_timber_town (8,7), facing down (output `press`).
- **B3** Entering stores spyder_timber_center (6,7) as the place to wake up (output `map`, "faint point").
- **B4** The nurse stands at (5,4).

## Every event of the map

| Event        | Fact   |
| ------------ | ------ |
| Create Nurse | B3, B4 |
| Go Outside   | B2     |
| Route Music  | B1     |

## Notes

- Healing here was not tried again. The nurse comes from the same file, `spyder_cathedral.yaml`: `baseline/event/heal-at-the-cathedral`.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_center --verify
R="baseline/tools/run baseline/map/spyder_timber_center/capture.py center"
$R map; $R press
```
