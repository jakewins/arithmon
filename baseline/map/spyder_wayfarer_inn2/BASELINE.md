---
feature: The Wayfarer Inn, upper floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_wayfarer_inn2.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_wayfarer_inn2
  tile: [5, 3]
  variables: driver default (`POST_INTRO`)
---

# The Wayfarer Inn, upper floor

## Summary

15x16, one connected part between the two stairs, with two guests, a television and the trainers Bravo and James.

"Output `room`" is what `capture.py room` prints, and so on.

## Behavior

- **B1** Look: map.png. The four people stand still (output `room`).
- **B2** 78 tiles; 182 steps were tried with a key (walkability.json, reach.json).
- **B3** Doors (output `room`): (4,2), going left, leads to the ground floor (3,2), facing left. (10,3), going right, leads to (11,3), facing right.
- **B4** On the way from one to the other, (13,3), where Bravo sees the player, can't be avoided. James at (9,7) can.
- **B5** Gae, the granny, at (4,15): "I can't explain it ... one moment my Cairfrey was healthy, the next it was sick!", "At least the Enforcers arrived so soon." (gae-1.png)
- **B6** Kim, the maniac, in bed at (5,6), seven pages (kim-1.png): "My tuxemon aren't sick! This is just an excuse to sell us medicine we don't need." / "When I was your age, we didn't have
  medicine. We swam in mountain streams and if you got a sniffle, well, tough!" / "And anyway, I saw the Enforcers coming down Route 4 before anyone so much as sniffled, so how could" / "..." /
  "ah ah achoo!" / "..." / "That doesn't mean anything. I have an itchy nose."
- **B7** The television, from (11,7) and (12,7) facing up and from (13,6) facing left: "The news is playing.", "The presenters are saying that there are unfounded rumors of an infection."
  (tv-11-1.png). Nothing else answers A.
- **B8** Music `music_cathedral_theme`, backdrop `interior`.

## Every event of the map

| Event                                                              | Fact                                      |
| ------------------------------------------------------------------ | ----------------------------------------- |
| Go downstairs, Go to the other downstairs                          | B3                                        |
| Play Music, Environment                                            | B8                                        |
| Create and Talk Granny, Create and Talk Maniac                     | B5, B6                                    |
| Watch TV                                                           | B7                                        |
| Create, Talk, Post Talk for Bravo and James, the second Talk Bravo | `baseline/battle/spyder_wayfarer1_victor` |

## Assets

- `mods/tuxemon/maps/spyder_wayfarer_inn2.tmx`

## Reproduce

```bash
for part in room talk; do baseline/tools/run baseline/map/spyder_wayfarer_inn2/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_wayfarer_inn2 --verify
```
