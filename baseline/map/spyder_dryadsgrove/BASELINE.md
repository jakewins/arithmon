---
feature: Dryad's Grove
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/db/encounter/spyder_dryadsgrove.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dryadsgrove
  tile: [36, 30]
  variables: driver default (`POST_INTRO`); `swimming:yes` for `water`
  party: [[rockitten, 60], [nut, 60]]
---

# Dryad's Grove

## Summary

A forest in two halves that aren't joined, not even over the water. The north: a river, high grass, five nymphs with monsters of level 50, and Volcoli on an island. The south: a boy, his dad and Ruff, between a tunnel and the sea.

"Output `press 33,14`" is what `capture.py press 33,14` prints, and so on.

## Behavior

### The place

- **B1** Look: map.png, at night night.png. Aquemini (34,15) up, Ignatia (24,8) right, Petra (15,5) down, Ferris (37,6) down, Volcoli (6,19), the dad (36,29) up. Sylvia starts at (14,14) and the boy at (25,30); both wander.
- **B2** Walkability on foot: 416 tiles, every step walked, no mismatch, no one-way step: 213 in the east, 197 in the south, the six water doors. `dryadsgrovevolcoli:yes` changes nothing on foot (folder of that name). With the swim (folder `swimming`, not walked) the north is one part of about 800 tiles, with the west and the island; the south stays apart.
- **B3** Doors (outputs `press`, `water`):

  | From                    | Going | To                                       | Way                                                                |
  | ----------------------- | ----- | ---------------------------------------- | ------------------------------------------------------------------ |
  | (39,7), (39,8)          | right | spyder_cotton_town (0,7), (0,8)          | on foot, but the town's side is shut, see B4                       |
  | (36,35)                 | up    | spyder_cotton_tunnel (31,3), facing down | on foot; from there one arrives at (36,36)                         |
  | (33,0), (34,0)          | up    | spyder_routed (33,39), (34,39)           | water, joined with the north                                       |
  | (15,39)                 | down  | spyder_routec (15,0)                     | water, joined with the south                                       |
  | (3,39), (7,39), (11,39) | down  | spyder_routec (3,0), (7,0), (11,0)       | water between rocks: **no way ashore or on**, only back to the sea |

- **B4** Cotton Town's statues block the way to the grove until Benden of the Dragon's Cave is beaten (`baseline/map/spyder_cotton_town`). So a child first comes by the river from Leather Town, with the surfboard.
- **B5** Who must be met (worked out from the walkability): **Ferris**, for everyone who comes or goes by Cotton Town: their two sight tiles (37,7) and (37,8) fill the way behind the door. From the river nobody has to be met, on the way to the east, the west or the island. In the south nobody fights. The fights: `baseline/battle/spyder_dryadsgrove_aquemini`.
- **B6** Music `music_mystic_island`, by day and night. The tunnel has no music of its own, so it goes on there.
- **B7** The dad, always: "I feel bad. When we got him that WOLFFSKY for his birthday, we never realized how much the vet fees would be." / "We just can't afford them. And then RUFF got in that fight ..." The boy: `baseline/event/ruff`.

### Wild monsters

- **B8** They come in the 62 patches of high grass, one for each 9 steps in it (output `grass`, 167 in 1,500 steps by day, 171 at night):

  | Time  | Monster   | Share | Levels   |
  | ----- | --------- | ----- | -------- |
  | Day   | Shybulb   | 60%   | 25 to 28 |
  | Day   | Coleorus  | 20%   | 25 to 28 |
  | Day   | Tourbidi  | 20%   | 20 to 25 |
  | Night | Narcileaf | 43%   | 25 to 28 |
  | Night | Sapsnap   | 43%   | 28 to 30 |
  | Night | Lambert   | 14%   | 25 to 28 |

## Every event of the map

| Event                                                                 | Fact                                          |
| --------------------------------------------------------------------- | --------------------------------------------- |
| Teleport to Cotton Town (2), Cotton Tunnel, Routed (2), Sea (4)       | B3                                            |
| The 62 encounters                                                     | B8                                            |
| Create and Talk Aquemini, Ignatia, Petra, Ferris (3 each), Sylvia (2) | `baseline/battle/spyder_dryadsgrove_aquemini` |
| Create Volcoli, Get Volcoli, Remove Volcoli                           | `baseline/event/wild-volcoli`                 |
| Create Boy, Talk Boy (2), Ruff (4), Return Ruff (2)                   | `baseline/event/ruff`                         |
| Create Dad, Talk Dad                                                  | B7                                            |
| Play Music, Environment Day, Environment Night                        | B6; `grass`, at night `night_grass`           |

## Looks like a fault upstream

- B3: three of the four ways from the sea end between rocks.
- On the water two events change the environment to and fro without end, "Environment Day" of the map and "Swim Day Environment" of `spyder.yaml` (seen with the player on (33,1); at night the same). It isn't seen in the picture; which background a battle on the water gets then was not tried.

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_dryadsgrove"
$W --verify; $W --verify --var dryadsgrovevolcoli=yes --out baseline/map/spyder_dryadsgrove/dryadsgrovevolcoli
$W --var swimming=yes --start 36,30 --start 33,14 --start 33,0 --out baseline/map/spyder_dryadsgrove/swimming
R="baseline/tools/run baseline/map/spyder_dryadsgrove/capture.py"
$R map; $R night; $R water; $R press 36,30; $R press 33,14; $R talk spyder_dryadsgrove_dad
$R grass 33,16 lr; $R grass 33,16 lr night
```
