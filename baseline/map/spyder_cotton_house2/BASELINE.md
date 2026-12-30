---
feature: The second house of Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_house2.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_house2
  tile: [6, 6]
  variables: driver default
  party: driver default
---

# House 2 of Cotton Town

## Summary

A home with three people, and a back door to a walled garden. "Output" is what `capture.py room` prints. No variable changes anything here.

## Behavior

- **B1** The room looks like map.png. It plays no music of its own: the town's `music_town_theme` goes on.
- **B2** The steps the player may take are in walkability.json, each tried with a key (53 tiles).
- **B3** Exits:

  | Exit | Facing | Leads to spyder_cotton_town | The way back arrives at |
  |---|---|---|---|
  | (6,7), (7,7) | down | (25,9), facing down | **(6,7)**, facing up |
  | (5,1) | up | (27,5), facing up, in the garden | (5,2), facing down |

- **B4** The people stand still:

  | Who | Place, facing | A from | Says |
  |---|---|---|---|
  | Neva, `spyder_cottonhouse2_neva` | (3,2) up | (2,2), (4,2), (3,3) | "Some conditions replace one another." / "Learning how conditions interact is key to becoming a master of tuxemon fighting." |
  | Sidney, `spyder_cottonhouse2_sidney` | (0,6) up | (0,5), (1,6), (0,7) | "Have you met the old man in City Park? He's obsessed with breaking records!" |
  | Davis, `spyder_cottonhouse2_davis` | (9,3) left | (9,4) | "I don't have a problem with people from other regions." / "Just don't come after my job, alright?" |

- **B5** Nothing else answers A: no object (49 tiles, four directions).

## Every event of the map

The tmx has 8: Go outside (2) B3; Create and Talk for Picnicker, Catgirl and Shopkeeper (6) B4.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_house2.tmx. Ours: public/assets/maps/spyder_cotton_house2.json and
public/assets/events/spyder_cotton_house2.yaml.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_cotton_house2/capture.py room
baseline/tools/run baseline/tools/walkability.py spyder_cotton_house2 --verify
```
