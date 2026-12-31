---
feature: The inn of Candy Port, upper floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_inn2.yaml
setup:
  map: spyder_candy_inn2
  tile: [5, 3]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The inn of Candy Port, upper floor

## Summary

Three guests: a monk who lost a bee, a honey hunter and a friend of bees.

"Output `inn2 talk`" is what `capture.py inn2 talk` of `baseline/map/spyder_candy_port` prints, and so on.

## Behavior

- **B1** Look: map.png, music `music_cathedral_theme`. 77 tiles, every step walked, no mismatch.
- **B2** (4,2), going left, leads to `spyder_candy_inn1` (3,2), facing left.
- **B3** Jess at (5,14): "I'm a wild honeybee hunter. Do you like honey?", YES and NO. From source: after either, and from then on, "It is so difficult to find bees now because there are less forests. In the past bee hunting was easy because the insects built their hives near foot trails."
- **B4** James at (7,9): "So, the clock is ticking, and the beehives are being depleted. What can we do if Fondent is developed like this?", STAY AND FIGHT! and LEAVE!. From source: from the next time on, after the first "Stay? Authorities in Fondent often look the other way when forest crimes take place! We are going to leave.", after the second "Leave? Sure. An island in the Archipelago."
- **B5** The monk at (1,4): `baseline/event/bee-sting`.
- **B6** Nothing else answers to A (output `inn2 press`).

## Every event of the map

| Event                                                      | Fact   |
| ---------------------------------------------------------- | ------ |
| Play Music, Go downstairs                                  | B1, B2 |
| Create Jess, Talk Jess Question, Talk Jess                 | B3     |
| Create James, Talk James Question, Stay, Leave             | B4     |
| Create Monk Before and After, Talk Monk (4), Bee Event (5) | B5     |

## Looks like a fault upstream

- B4: James gives no answer right after the choice.

## Notes

None.

## Assets

- `mods/tuxemon/maps/spyder_candy_inn2.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_inn2 --verify
R="baseline/tools/run baseline/map/spyder_candy_port/capture.py inn2"
for m in map press doors talk; do $R $m; done
```
