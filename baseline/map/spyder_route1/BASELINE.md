---
feature: Route 1 map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route1.tmx
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route1
  tile: [20, 18]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# Route 1

## Summary

A route of 40x20 tiles between Paper Town and Cotton Town, with grass, three ledges and one character. Two more parts of the
map, in the west and in the east, have no way on foot to the middle.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** The map looks like map.png, at night like map-night.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`).
- **B3** On foot it has these parts: the middle, 284 tiles, from Paper Town to Cotton Town; the east, 61 tiles, open only
  from Brideswood; and the sea tiles (0,6) and (0,7).
- **B4** So the only way from the middle to Brideswood is by way of other maps.
- **B5** Exits. Each needs the player to face the edge (output `day`; the sea in output `sea`):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (13,19), (14,19) | down | spyder_paper_town | (13,0), (14,0) |
  | (21,0) to (27,0) | up | spyder_cotton_town | (21,39) to (27,39), the same x |
  | (39,4), (39,5) | right | spyder_brideswood | (0,4), (0,5) |
  | (0,6), (0,7) | left | spyder_routec | (39,6), (39,7) |

- **B6** The player keeps the facing. Back from Route C a swimmer arrives at (0,6) or (0,7), facing right.
- **B7** A swimmer gets to 49 tiles in the west: the water, the shore and the grass there. No step leads from there to the
  middle (output `sea`, sea.png).
- **B8** The three ledges are at y=2, y=6 and y=10. A player goes down over one with one hold of the key: from (13,9) by
  (13,10) to (13,11), 32 frames, at walking pace and without a jump (output `ledges`, ledge.png). Nobody gets up over
  a ledge.
- **B9** The ways up are the gaps (17,2), (23,2), (24,2), (12,6), (18,10) and (19,10) (walkability.json).
- **B10** The sign at (24,17) says "Route 1. Take care!" (sign-1.png). It is read from (24,16), (25,17) and (24,18). It is the only
  thing on the map that answers A, apart from Bjorn (output `day`: 345 tiles, four directions).
- **B11** Bjorn is the only character: `baseline/npc/spyder_route1_bjorn`.
- **B12** The music is `music_the_wild_places`. The doors to both towns change it to `music_town_theme`.
- **B13** The backdrop for battles is `grass` by day and `night_grass` at night (events in outputs `day`, `night`).
- **B14** No variable changes anything here: no event of the map asks for one (spyder_route1.tmx).

## Every event of the map

The tmx has 25. Names are upstream's.

| Event | Fact |
|---|---|
| Teleport to Cotton Town (7), Teleport to Route1 (2, to Paper Town), Brideswood A and B, Sea 1 and 2 | B5 |
| Route Music; Environment Day, Environment Night | B12, B13 |
| Route 1 Sign | B10 |
| Create Beachcomber, Talk Beachcomber | `baseline/npc/spyder_route1_bjorn` |
| Encounters (4), Encounters West, Encounters East | `baseline/mechanic/random-encounters`, `baseline/mechanic/grass` |

## Looks like a fault upstream

- For a swimmer in the west, "Environment Day" of this map and "Swim Day Environment" of spyder.yaml undo each other
  on each frame, 30 times a second each (output `sea`). So a battle there should get `grass` or `ocean` by
  chance; that battle was not observed. The same event in Paper Town leaves swimmers out.
- The two exits to Paper Town are named "Teleport to Route1".

## Notes

- reach.json lists (10,1), (10,2) and (13,12) as `cut_off_by_npcs`. The first two have a way on foot; (13,12) is
  where Bjorn stood during the export.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_route1.tmx. Ours: public/assets/maps/spyder_route1.json and
public/assets/events/spyder_route1.yaml.

## Reproduce

```bash
for part in day night ledges sea; do baseline/tools/run baseline/map/spyder_route1/capture.py $part; done
```
