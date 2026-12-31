---
feature: The inn of Candy Port, ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_inn1.yaml
setup:
  map: spyder_candy_inn1
  tile: [11, 9]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 30]]
---

# The inn of Candy Port, ground floor

## Summary

Five people with one text each, most of them about illegal logging. No bed, no healing.

"Output `inn1 talk`" is what `capture.py inn1 talk` of `baseline/map/spyder_candy_port` prints, and so on.

## Behavior

- **B1** Look: map.png, music `music_cathedral_theme`. 100 tiles, every step walked, no mismatch.
- **B2** (10,11), (11,11) and (12,11), going down, lead to `spyder_candy_port` (22,5), facing down. (4,2), going right, leads to `spyder_candy_inn2` (5,2), facing right.
- **B3** The people, each time the same (output `inn1 talk`):

  | Who         | Stands                               | Says                                                                                                                                                             |
  | ----------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Cott        | (11,6), over the counter from (11,8) | "Welcome to Cott's Candy Inn. My name is Cott." (text from source)                                                                                               |
  | Henrik      | (6,6)                                | "The old man has been exiled. He wasn't afraid to expose and denounce tycoons who engage in illegal logging and deforestation."                                  |
  | Bob         | (6,8)                                | "Fondent is a dangerous continent for environmental activists." / "But no matter how short my life may be, I will continue to fight to protect the environment." |
  | Lyle        | (1,14)                               | "I was arrested and threatened with death on several occasions but I have gotten used to this kind of intimidation."                                             |
  | a professor | (9,2)                                | "Some journalists are afraid of being arrested if they report on illegal logging."                                                                               |

- **B4** Nothing else answers to A (output `inn1 press`). Nobody has to be spoken to.

## Every event of the map

| Event                                                                | Fact |
| -------------------------------------------------------------------- | ---- |
| Play Music                                                           | B1   |
| Go upstairs, Teleport to Port                                        | B2   |
| Create and Talk of Guard, Maniac, Pirate, Prof; Make Cott, Talk Cott | B3   |

## Looks like a fault upstream

None.

## Notes

- Henrik has the name and look of the enforcer in Candy Town.

## Assets

- `mods/tuxemon/maps/spyder_candy_inn1.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_inn1 --verify
R="baseline/tools/run baseline/map/spyder_candy_port/capture.py inn1"
for m in map press doors talk; do $R $m; done
```
