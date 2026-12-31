---
feature: The radio tower
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_radiotower.tmx
setup:
  map: spyder_radiotower
  tile: [2, 17]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes` and `omnichannel1wall:yes`, the item `spyder_pass`
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]
---

# The radio tower

## Summary

The top of Omnichannel, 14x21 tiles: Beaverbrook with Zoolander and Donald, and the studio behind them. The last battle and the announcement happen here, and with them the main story ends. There are no credits.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 213 tiles, every step walked, no mismatch, no one-way step.
- **B3** Door: (2,18) to `spyder_omnichannel4` (10,2), facing down (output `last`). (3,18) to (11,2): from source, not observed (`spyder_radiotower.tmx`). The way back needs no pass. The map has no wild monsters.
- **B4** People before the battle: Beaverbrook (9,12), Zoolander (7,14), Donald (11,14), Worm (5,2), the Duke of Dead Air (8,2), all facing down.
- **B5** Zoolander: "You really are a diamond in the rough, aren't you?" Donald: "Back again? I should have fed you into the meat grinder back at Scoop HQ." Each time, turning to the player (output `talk`). They can be reached only between the battle and the announcement.
- **B6** A line across the whole width at y=16 starts the battle, one at y=5 the announcement: `baseline/battle/spyder_omnichannel_beaverbrook`, `baseline/event/radio-announcement`.
- **B7** Later only Worm and the Duke are there, and nothing answers (output `after`).

## Every event of the map

| Event                                                        | Fact                                             |
| ------------------------------------------------------------ | ------------------------------------------------ |
| Teleport to Omnichannel 4 (two)                              | B3                                               |
| Play Music, Environment                                      | B1                                               |
| Create Zoolander, Talk Zoolander, Create Donald, Talk Donald | B4, B5                                           |
| Create Beaverbrook, Stop! (y=16)                             | `baseline/battle/spyder_omnichannel_beaverbrook` |
| Create Worm, Create The Duke of Dead Air                     | B4, B7                                           |
| Stop! (y=5)                                                  | `baseline/event/radio-announcement`              |

## Assets

- `mods/tuxemon/maps/spyder_radiotower.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_radiotower --verify
R="baseline/tools/run baseline/map/spyder_radiotower/capture.py"
for m in map press "talk spyder_route3_zoolander spyder_scoop_donald" last loss "later 9" "mash 6" "mash 30" fainted after; do $R $m; done
```
