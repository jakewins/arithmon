---
feature: Route D
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routed.tmx
setup:
  map: spyder_routed
  tile: [6, 0], swimming, out of Flower City
  variables: driver default (`POST_INTRO`), with `swimming:yes`
  party: [[rockitten, 60]]
---

# Route D

## Summary

Two pieces of river with grass and a forest between them, and nobody there: one joins Flower City with Leather Town, the other Leather Town with Dryad's Grove. Every way in is on the water, so nobody comes here without the surfboard.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png, at night night.png. No characters, no signs, no high grass; nothing answers A (732 tiles, four directions).
- **B2** Walkability: 584 tiles on land and at the doors, every step walked, no mismatch (walkability.json). With the swim (folder `swimming`, not walked) there are **two parts that aren't joined**: the upper one with 732 tiles, from Flower City to Leather Town, and the lower one with 50, from Leather Town to the grove. So **the way from Flower City to the grove leads through Leather Town**.
- **B3** Doors, each lands on the water (output `press`; (6,0) was taken the other way):

  | From                | Going | To                                           |
  | ------------------- | ----- | -------------------------------------------- |
  | (5,0), (6,0), (7,0) | up    | spyder_flower_city (25,39), (26,39), (27,39) |
  | (39,4), (39,5)      | right | spyder_leather_town (0,4), (0,5)             |
  | (39,32), (39,33)    | right | spyder_leather_town (0,32), (0,33)           |
  | (33,39), (34,39)    | down  | spyder_dryadsgrove (33,0), (34,0)            |

- **B4** **No music**: the map asks for `lunar_joyride.mp3`, and the game answers "Entry 'lunar_joyride.mp3' not found in table 'music'" (output `map`; `baseline/mechanic/music` B11).

## Ours by design

- B4: ours plays the tune that upstream's map means, `music_lunar_joyride` (STORY-0295).

## Every event of the map

| Event                                                          | Fact |
| -------------------------------------------------------------- | ---- |
| Teleport to Dryad (2), to Flower City (3), to Leather Town (4) | B3   |
| Play Music                                                     | B4   |

## Looks like a fault upstream

- B4: the record's name is `music_lunar_joyride`. The tune is there, by FoxSynergy, CC-BY 3.0 (`ATTRIBUTIONS.md`).

## Notes

- The monsters in the water come from `spyder.yaml` and were off: STORY-0307, STORY-0308.

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_routed"
$W --verify; $W --var swimming=yes --start 5,0 --start 33,39 --out baseline/map/spyder_routed/swimming
R="baseline/tools/run baseline/map/spyder_routed/capture.py"
$R map; $R night; $R press
```
