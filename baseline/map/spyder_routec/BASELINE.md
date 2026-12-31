---
feature: Route C, the sea between Paper Town and Candy Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routec.tmx
  - mods/tuxemon/db/encounter/spyder_routec.yaml
setup:
  map: spyder_routec
  tile: [38, 35]
  variables: driver default (`POST_INTRO`), `swimming:yes`; `hospitalcure:yes` for `cure`
  party: [[rockitten, 60]]
---

# Route C

## Summary

A sea of 40x40 tiles with small islands. It joins Paper Town, Route 1, Dryad's Grove, Candy Town and Candy Port, for swimmers only. Of twelve trainers only More, before Paper Town, can't be avoided. On the big island is the Dragon's Cave, shut until the hospital's cure.

"Output `route`" is what `capture.py route` prints, and so on.

## Behavior

- **B1** Look: map.png, at night map-night.png. The map starts no music: the one from the map before goes on. Background `ocean`, at night `night_ocean`.
- **B2** Walkability without the surfboard: 66 tiles in several pieces, every step walked, no mismatch (walkability.json, reach.json). With it 174 tiles of land and about 1100 of water can be reached (output `cure`, computed; `baseline/mechanic/surfing`).
- **B3** Doors (output `doors`):

  | Exit                         | Facing | Leads to                                                                               |
  | ---------------------------- | ------ | -------------------------------------------------------------------------------------- |
  | (0,8) to (0,15)              | left   | `spyder_candy_town` (39,28)                                                            |
  | (0,30) to (0,37)             | left   | `spyder_candy_port` (39,15). From source                                               |
  | (39,34) to (39,37)           | right  | `spyder_paper_town` (0,15)                                                             |
  | (39,6), (39,7)               | right  | `spyder_route1` (0,6), (0,7). Taken in `baseline/mechanic/surfing` from the other side |
  | (3,0), (7,0), (11,0), (15,0) | up     | `spyder_dryadsgrove` (3,39), (7,39), (11,39), (15,39). From source                     |
  | (12,23), on the big island   | up     | `spyder_dragonscave` (12,39)                                                           |

- **B4** All doors but the cave's are joined (output `route`, computed). From every tile a door can be reached, so nobody is shut in. Whoever lands on an island can go on by asking for the water again.
- **B5** **Between Paper Town and all the rest every way crosses More's sight.** The other sights, and all who fight only when spoken to, can be passed.
- **B6** Before the cure Nigel stands before the cave: `baseline/npc/spyder_searoutec_nigel`. After it the cave is joined with the rest (output `cure`).
- **B7** Two swimmers without a fight, who swim about far and wide, each time the same (output `talk`): Alpha, who starts at (30,22), "Keep it up! Not far to Paper Town now."; Beta, who starts at (15,30), "I've heard strange cries and seen belching smoke from up ahead. I'm not swimming any further!"
- **B8** The trainers: `baseline/battle/spyder_searoutec_more`. Wild monsters, level 22 to 26 by day and 25 to 29 at night, one in 30 or in 9 steps: `baseline/mechanic/surfing` B9, B10.
- **B9** On the islands nothing answers to A but the people (outputs `press 0` to `press 2`).

## Every event of the map

| Event                                                  | Fact |
| ------------------------------------------------------ | ---- |
| Environment Day, Environment Night                     | B1   |
| The Teleports                                          | B3   |
| Create Swimmer and Swimmer2, Talk Swimmer and Swimmer2 | B7   |
| Create, Talk and Post Talk of the twelve               | B8   |
| Create Nigel (2), Talk Nigel (2), Post Talk Nigel      | B6   |

## Looks like a fault upstream

- B1: no music of its own.

## Notes

- From the tiles in the water A wasn't pressed, but for the people.
- The doors in the water beyond the trainers were not taken from here.

## Assets

- `mods/tuxemon/maps/spyder_routec.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_routec --verify
R="baseline/tools/run baseline/map/spyder_routec/capture.py"
for m in map night route cure doors "press 0" "press 1" "press 2" talk; do $R $m; done
```
