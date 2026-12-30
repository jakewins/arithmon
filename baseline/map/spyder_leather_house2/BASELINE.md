---
feature: The miner's house in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_house2.tmx
  - mods/tuxemon/db/npc/spyder_leather_town_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_house2
  tile: [4, 5]
  variables: driver default (`POST_INTRO`), listed in walkability.json
---

# The miner's house

## Summary

A room of 10x8 tiles with three people and a television. "Output `room`" is what `capture.py room` prints.

## Behavior

- **B1** The room looks like map.png. It has no music of its own, so the town's goes on (from the map's list of events).
- **B2** The steps the player may take are in walkability.json (55 tiles in reach.json, each step tried with a key).
- **B3** The exits are (2,7) and (3,7), facing down, both to spyder_leather_town (30,28), facing down. The door there, (30,27),
  arrives at (2,7), facing up.
- **B4** All three stand still, facing down, and turn to the player (outputs `room`, `talk`; gabe-1.png, memphis-1.png, elias-1.png):

  | Who | Tile | A from | Text |
  |---|---|---|---|
  | Gabe | (6,6) | all four sides | "I work for Shaft." / "..." / "Where's my helmet? I don't need one, I control the truck remotely from our offices." / "Pretty soon, most jobs in the mines will be automated." |
  | Memphis | (0,4) | (0,3), (1,4), (0,5) | "You won't believe what they're digging up in Route 3." / "I've never seen an egg that big." / "Oops, I've said too much." |
  | Elias | (9,4) | (9,3), (8,4), (9,5) | "Wow! One day I'm going to be a trainer just like you!" |

- **B5** The television, (3,2) and (4,2). A from (2,2), (5,2), (3,3) and (4,3): "A little green mon is lifting a ship out of a
  swamp." (tv-1.png)
- **B6** Nothing else answers A (52 tiles, four directions).

## Every event of the map

The tmx has 8.

| Event | Fact |
|---|---|
| Go outside | B3 |
| TV | B5 |
| Create and Talk for Scientist, Miner, Snugglepot (6) | B4 |

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_leather_house2/capture.py"
$R room; $R talk
```
