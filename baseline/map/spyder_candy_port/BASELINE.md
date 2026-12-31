---
feature: Candy Port
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_port.yaml
setup:
  map: spyder_candy_port
  tile: [22, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# Candy Port

## Summary

A quay of 40x20 tiles south of Candy Town, with an inn, a monk with a story, and the captain's landing. Nobody fights here.

"Output `port talk`" is what `capture.py port talk` prints, and so on.

## Behavior

- **B1** Look: map.png. Music `music_town_theme`. The map sets no background of its own.
- **B2** Walkability: 213 tiles, every step walked, no mismatch.
- **B3** Doors (output `port doors`):

  | Exit                         | Facing | Leads to                                   |
  | ---------------------------- | ------ | ------------------------------------------ |
  | (22,4)                       | up     | `spyder_candy_inn1` (11,10)                |
  | (11,0), (37,0)               | up     | `spyder_candy_town` (11,39), (37,39)       |
  | (0,11), (0,12)               | left   | `spyder_diamond_hill` (19,51), (19,52)     |
  | (0,13) to (0,17), in water   | left   | `spyder_diamond_hill` (19,55). From source |
  | (39,10) to (39,17), in water | right  | `spyder_routec` (0,35). From source        |

- **B4** On foot the inn, the town and the hill are joined, also from the captain's landing (37,13); swimming, the sea too. From every tile a door can be reached (output `port route`, computed).
- **B5** The monk at (21,8), from four sides: "Port authority seized more than 15 illegal containers of timber on a ship. Have you heard about it?", then THAT'S CRAZY! and THAT'S WILD! (output `port talk`). From source: after either answer, and from then on every time, "The business owner didn't pay the required bribe for the timber, so the officials decided to confiscate it all."
- **B6** The captain stands at (37,8), facing left, once `captainreturns` is `yes`: "Ahoy there! Where would you like to go?", PAPER, LEATHER, FLOWER, TIMBER, CANDY PORT (output `port captain`). The journeys: `baseline/event/captains-boat`.
- **B7** The captain speaks here only with `seencandy:yes` (from source). Who came by sea and never set foot in Candy Town gets no word, until they have been there.

## Every event of the map

| Event                                                       | Fact   |
| ----------------------------------------------------------- | ------ |
| Play Music                                                  | B1     |
| The Teleports                                               | B3     |
| Create Monk, Talk Monk, Talk Monk Question                  | B5     |
| Create Captain, Talk Captain - Candy, the five Destinations | B6, B7 |

## Looks like a fault upstream

- B7: silence instead of a list without Candy Port.

## Notes

- Every row in the water lands on the same tile on the other side.

## Assets

- `mods/tuxemon/maps/spyder_candy_port.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_port --verify
R="baseline/tools/run baseline/map/spyder_candy_port/capture.py port"
for m in map press doors route talk captain; do $R $m; done
```
