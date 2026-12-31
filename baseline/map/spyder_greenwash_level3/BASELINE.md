---
feature: Greenwash's top floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash_level3.tmx
  - mods/tuxemon/maps/spyder_greenwash_level3.yaml
setup:
  map: spyder_greenwash_level3
  tile: [2, 5]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Greenwash's top floor

## Summary

16x14 tiles, nobody there, no battle. Three e-mails and a note. The three flashbacks play on it.

## Behavior

- **B1** Look: map.png. No music and no background of its own.
- **B2** Walkability: 85 tiles, every step walked, no mismatch. The big hole, (1..5,9..13), can't be reached.
- **B3** Doors, played (output `doors`): (1,4) up leads to `spyder_greenwash_level2` (4,4), (2,4) up to (5,4), both down.
- **B4** To read with A, from the tiles around (output `press`, texts from source):

  | At      | Text                                                                                                                                                         |
  | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | (7,3)   | Looten to the staff, ten pages: the last test failed, the next will be a success, "Please disregard any rumors or concerns"                                  |
  | (8,3)   | "Note from Dempsey" / "'Fusion experiment risks: unstable creatures, environmental damage, human casualties. Must convince Looten to shut down experiment.'" |
  | (9,3)   | Dempsey to Looten: "The creatures we're creating are not what I expected. They're... unstable."                                                              |
  | (10,10) | Selby to Looten: "I've been thinking a lot about the De-Fossilator and I have to admit, I'm getting a bit uneasy about the whole thing."                     |

- **B5** The flashbacks: `baseline/event/greenwash-flashbacks`.

## Every event of the map

| Event                                                       | Fact                                  |
| ----------------------------------------------------------- | ------------------------------------- |
| Teleport to Level 2a, Teleport to Level 2b                  | B3                                    |
| PC1, PC2, PC3, Note                                         | B4                                    |
| FlashBack Incident, Flashback Dempsey, Flashback Fossilator | `baseline/event/greenwash-flashbacks` |

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_greenwash_level3 --verify
R="baseline/tools/run baseline/map/spyder_greenwash_level3/capture.py"; $R map; $R doors; $R press
```
