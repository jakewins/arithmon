---
feature: The first house of Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_house1.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_house1
  tile: [6, 6]
  variables: driver default
  party: driver default
---

# House 1 of Cotton Town

## Summary

A home with two people and a television. "Output" is what `capture.py room` prints. No variable changes anything here.

## Behavior

- **B1** The room looks like map.png. It plays no music of its own: the town's `music_town_theme` goes on.
- **B2** The steps the player may take are in walkability.json, each tried with a key (51 tiles).
- **B3** The exits are (6,7) and (7,7), facing down, both to spyder_cotton_town (27,27), facing down. The door there arrives at **(6,7)**, facing up.
- **B4** The people:

  | Who | Place | Says |
  |---|---|---|
  | Juliana, `spyder_cottoncafe_juliana` | (3,5), wanders | "I feel so safe seeing all the Enforcers around. You can never be too careful." / "The newspapers are always reporting terrible crimes in this very region!" |
  | Rodger, `spyder_cottonhouse1_rodger` | (7,2) down, from (6,2) and (8,2) | "Did you know it's possible for tuxemon to have two elements?" / "Even a technique can belong to two elements at one." |

- **B5** The television (9,2), from (8,2) facing right and (9,3) facing up: "It's the latest reality show: people and their tuxemon complete challenges on a remote island." (tv-1.png)
- **B6** Nothing else answers A (50 tiles, four directions).

## Every event of the map

The tmx has 6: Go outside B3; Create Homemaker, Talk Homemaker, Create Firefighter, Talk Firefighter B4; Watch TV B5.

## Looks like a fault upstream

- Juliana is here and in the café at the same time.
- She can stand on the exit tiles, (6,7) and (7,7) (output, "in a minute").
- "at one" in Rodger's text is a slip for "at once".

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_house1.tmx. Ours: public/assets/maps/spyder_cotton_house1.json and
public/assets/events/spyder_cotton_house1.yaml.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_cotton_house1/capture.py room
baseline/tools/run baseline/tools/walkability.py spyder_cotton_house1 --verify
```
