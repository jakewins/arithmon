---
feature: Paper Town map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# Paper Town

## Summary

The player's home town, 40x20 tiles: four houses, a daycare and a mart. Exits lead north to Route 1 and
east to Brideswood. The town is four separate areas on foot, joined only through other maps.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The town looks like north_west.png, north_exit.png, north_east.png, south_west.png, mart.png and
  south_east.png. The player is drawn behind roofs: at (9,3) only the top of the cap shows
  (north_west.png).
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on
  each of the 415 reachable tiles, with no difference (reach.json, `verified`).
- **B3** On foot the reachable tiles form four areas: the town (366 tiles), the fenced yard of the
  daycare (38 tiles, x 21-28, y 0-5), the strip by the east exit (10 tiles, x 35-39, y 6-7) and the
  water tile (0,15). Rocks at (34,6) and (34,7) separate the town from the east strip (reach.json).
- **B4** The player can walk onto the tree rows along the south edge, x 12-39, y 16-17, by way of (10,15)
  (south_tree_row.png; output "walked to"). This is upstream's behavior and not a mistake in the export.
- **B5** No step in the reachable area is one-way (reach.json, `one_way` is empty).
- **B6** Doors work by stepping on them, and the player arrives facing up (output "door"):

  | Door | Leads to | Arrives at |
  |---|---|---|
  | (10,6) | spyder_downstairs | (4,6) |
  | (20,4) | spyder_paper_daycare | (3,8) |
  | (19,12) | spyder_paper_scoop | (6,10) |
  | (10,12) | spyder_paper_manor | (6,7) |
  | (32,5) | spyder_paper_rival_downstairs | (1,11) |

- **B7** Edge exits also need the player to face the edge (output "door"):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (13,0), (14,0) | up | spyder_route1 | (13,19), (14,19) |
  | (39,6), (39,7) | right | spyder_brideswood | (0,26), (0,27) |
  | (21,3), in the yard | left | spyder_paper_daycare | (13,7) |

- **B8** The exits to Route 1 work only when `firstfightdue` is `no`. From source, not observed:
  spyder_paper_town.tmx:129, :138.
- **B9** The west edge (0,14) to (0,17) leads to spyder_routec (39,35), facing left. It is water, and no
  step on foot leads to it (output of the export). From source, not observed: spyder_paper_town.tmx:206.
- **B10** Signs, read with A from a tile next to them (output "sign"):

  | Sign | Text | Screenshot |
  |---|---|---|
  | (12,1) | "Welcome to Paper Town: The gateway to Fondent!" then "North: Route 1 / South: - / West: Route C / East: Brideswood" | town_sign-1.png, town_sign-2.png |
  | (12,6) | "Home sweet home!" | home_sign-1.png |
  | (16,4) | "Daycare Center: Under construction." | daycare_sign-1.png |
  | (16,12) | "Buy things here" | mart_sign-1.png |
  | (4,15) | "The sign reads, 'Under repairs'" | repairs_sign-1.png |

- **B11** The daycare sign has another text once `seentimber` is `yes`. From source, not observed:
  spyder_paper_town.tmx:172.
- **B12** Two NPCs exist at the start: `spyder_sign` at (4,15), which blocks the pier, and
  `spyder_papertown_silver` at (10,14) (output "npcs"; south_west.png). With them in place, (4,15),
  (4,16) and (10,14) cannot be reached (reach.json, `cut_off_by_npcs`).
- **B13** `spyder_sign` is not created once `captainreturns` is `yes`. From source, not observed:
  spyder_paper_town.tmx:93.
- **B14** The music is `music_town_theme` (output "music").
- **B15** A player without a tuxemon who steps on (13,1) or (14,1) is stopped by Dante and sent back. From
  source, not observed: spyder_paper_town.tmx:155.

## Assets

Under upstream/mods/tuxemon/, with our copy in public/assets/maps/:

- gfx/tilesets/core_city_and_country, core_outdoor, core_set pieces, core_buildings, core_outdoor_water,
  core_outdoor_nature: copies with the same names, .png
- maps/spyder_paper_town.tmx: spyder_paper_town.json; its events are in
  public/assets/events/spyder_paper_town.yaml

These copies exist; they were not compared with upstream's.

## Reproduce

`baseline/tools/run baseline/map/spyder_paper_town/capture.py`
