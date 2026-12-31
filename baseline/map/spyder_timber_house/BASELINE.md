---
feature: Zed's house in Timber Town, and the trade
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_house.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_house
  tile: [6, 6]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 12], [chillimp, 20]]; `without` and `box` have no Chillimp in the party
---

# Zed's house in Timber Town

## Summary

One firefighter, Zed, who trades a Tikoal for a Chillimp. "Output `trade`" is what `capture.py trade` prints; outputs `map` and `press` are those of `baseline/map/spyder_timber_center/capture.py house ...`.

## Behavior

- **B1** The house looks like map.png. It has no music of its own: the town's goes on. 52 tiles (walkability.json, every step walked).
- **B2** The exit (6,7), going down, leads to spyder_timber_town (19,37), facing down. The door there arrives at (6,7), facing up.
- **B3** Zed stands at (1,5), facing right. Speaking works from above, below and the left; nothing else answers A.
- **B4** Without a Chillimp in the party, each time: "Hey, do you treat your tuxemon with proper respect?!" / "Sorry, I can be very blunt." / "But you wouldn't believe the damage that tuxemon can do if they aren't taken proper care of." / "Last week a Tikoal almost burnt down its owner's house!" One in the box doesn't count (outputs `without`, `box`).
- **B5** With one: the first three of these pages (zed-3.png), then at once YES or NO, with the mark on YES. **No text asks a question before it.** NO ends the talk, and one can ask again (output `no`).
- **B6** YES: "Hey, do you want a TIKOAL? I could really do with a CHILLIMP, if you've got one.", and at once the list of the party, where only a Chillimp can be chosen. The rest is as in `baseline/event/flower-city-trades`: a level 20 Chillimp becomes a level 20 Tikoal with full health in the same place (output `trade`).
- **B7** Afterwards Zed says nothing at all.

## Every event of the map

| Event                                  | Fact   |
| -------------------------------------- | ------ |
| Go Outside                             | B2     |
| Create Firefighter                     | B3     |
| Talk Firefighter - No Chillimp         | B4     |
| Talk Firefighter - Has Chillimp        | B5     |
| Talk Firefighter - Will Trade Chillimp | B6, B7 |

## Looks like a fault upstream

- **Going back from the list ends the trade for good** (output `back`): the player keeps the Chillimp, `fire_timber_hastraded` is `yes`, and Zed never speaks again. The same as the four trades of Flower City.
- YES or NO comes before the question (B5).

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_timber_house --verify
C="baseline/tools/run baseline/map/spyder_timber_center/capture.py house"
$C map; $C press
R="baseline/tools/run baseline/map/spyder_timber_house/capture.py"
for m in without trade no back box; do $R $m; done
```
