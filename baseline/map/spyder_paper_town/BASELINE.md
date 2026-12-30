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

"Output" is what `capture.py` prints. "Output `free`" is what `states.py free` prints, and so on. The states:
`not-met`, `met` and `bins` before the first monster, `free` after the first fight, `timber` after Timber Town,
`returned` after the captain is back.

- **B1** The whole town is in map.png, at night in map-night.png. Closer, it looks like north_west.png, north_exit.png, north_east.png, south_west.png, mart.png and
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

- **B8** The exits to Route 1 work only when `firstfightdue` is `no`: `baseline/event/town-road-blocks`. The other
  doors are open in each state (outputs of `states.py`, "doors that are open now").
- **B9** The west edge (0,14) to (0,17) leads to spyder_routec (39,35), facing left (output `swim`). It is water, and no
  step on foot leads to it (output of the export). From Route C a swimmer comes back to (0,15), facing right.
- **B10** Signs, read with A from a tile next to them (output "sign"):

  | Sign | Text | Screenshot |
  |---|---|---|
  | (12,1) | "Welcome to Paper Town: The gateway to Fondent!" then "North: Route 1 / South: - / West: Route C / East: Brideswood" | town_sign-1.png, town_sign-2.png |
  | (12,6) | "Home sweet home!" | home_sign-1.png |
  | (16,4) | "Daycare Center: Under construction." | daycare_sign-1.png |
  | (16,12) | "Buy things here" | mart_sign-1.png |
  | (12,12) | "Sunnyside Manor: If we are not home leave a message with our housekeeper." | manor_sign-1.png |
  | (28,5) | "Billie's House" | rival_sign-1.png |
  | (4,15) | "The sign reads, 'Under repairs'" | repairs_sign-1.png |

- **B11** With `seentimber` `yes` the daycare sign says "Daycare Center: Open now!" (daycare_open-1.png).
- **B12** Two NPCs exist at the start: `spyder_sign` at (4,15), which blocks the pier, and
  `spyder_papertown_silver` at (10,14) (output "npcs"; south_west.png). With them in place, (4,15),
  (4,16) and (10,14) cannot be reached (reach.json, `cut_off_by_npcs`).
- **B13** With `captainreturns` `yes` there is no `spyder_sign`. `spyder_captain` stands at (4,14), facing up, and two monsters
  wander in the daycare yard: `spyder_rockittenfrolicking` from (24,2) and `spyder_conileaffrolicking` from (27,3)
  (map-returned.png). A next to them does nothing (output `yard`). No other character appears in any state.
- **B14** The music is `music_town_theme` (output "music").
- **B15** A player without a monster who steps on (13,1) or (14,1) is stopped by Dante and sent back:
  `baseline/event/town-road-blocks`.
- **B16** The steps that the map allows are the same in the six states ("steps as in walkability.json: True"). Only the
  characters differ.

What A answers to, from each of the 358 tiles that the player can walk to, in four directions (outputs of `states.py`):

- **B17** Signs, from each side that is open: (12,1) from (11,1), (13,1), (12,2); (12,6) from (12,5), (13,6), (12,7); (16,4) from
  (16,3), (15,4), (16,5); (28,5) from (28,6), and from
  the yard at (28,4) through the fence; (12,12) from (12,11), (13,12), (12,13); (16,12) from (16,11), (15,12),
  (16,13); (4,15) only from (4,14). They answer in each state, but for (4,15), which is gone with `captainreturns`.
- **B18** The bins answer only to a player without a monster: `baseline/event/first-monster`.
- **B19** `spyder_papertown_silver` answers from all four sides, in each state: `baseline/npc/spyder_papertown_silver`.
- **B20** Nothing else answers, nor in the yard and on the strip by the east exit (output `yard`). The doors of the houses are no different from the ground until the player steps on them.

The pier, (4,15) and (4,16) (outputs `swim`, `swim-returned`; the encounters at sea were switched off):

- **B21** On foot nobody gets to (4,16), in any state. First the sign is on (4,15), the only way to it, and later the captain is
  on (4,14), the only way to (4,15).
- **B22** A swimmer gets there, from (4,17). The surfboard comes from Timber Town. On (4,16) the player stands and no
  longer swims, and `swimming` goes to `no` (swim.png).
- **B23** With the sign there, no direction key moves the player from (4,16). A facing up reads the sign. A facing down asks "Do
  you want to swim?", and YES lets the player step down into the water. So the player is not stuck, but only the
  surfboard leads away.
- **B24** With the captain back, the player can go to (4,15) and speak to him from behind, and leave the same two ways
  (swim-returned.png).

The captain, with `captainreturns` `yes` (output `captain`; the journey itself is STORY-0290):

- **B25** From each side: "Ahoy there! Where would you like to go?", then PAPER, LEATHER, FLOWER. `seentimber` adds TIMBER, and
  `seencandy` adds CANDY PORT too (captain-1.png, captain-choice.png). He turns to the player.
- **B26** Cancel leaves the player there, and nothing is set. PAPER is a journey too: it puts the player on (4,13).

  | Choice | Arrives at | Facing |
  |---|---|---|
  | PAPER | spyder_paper_town (4,13) | up |
  | LEATHER | spyder_leather_town (17,19) | right |
  | FLOWER | spyder_flower_city (17,30) | up |
  | TIMBER | spyder_timber_town (8,21) | up |
  | CANDY PORT | spyder_candy_port (37,13) | down |

## Every event of the map

The tmx has 53. Names are upstream's.

| Event | Fact |
|---|---|
| Play Music; Environment Day, Environment Night (`grass`, `night_grass`) | B14; ran in outputs `free` and `night` |
| Teleport to Protagonist House, Daycare, Mart, Manor, Rival | B6 |
| Teleport to Route 1 (2), Brideswood A and B, Daycare Back | B7, B8 |
| Teleport to Sea Route | B9 |
| Paper Town Sign, Mart Sign, Sign for Protagonist House, Sunnyside Manor, Rival House | B10, B17 |
| Sign for Daycare, Before Opening and After Opening | B10, B11 |
| Sign Repairs, Under Repairs | B10, B12, B13 |
| Create Homemaker, Talk homemaker | B12, B19 |
| Create Conileaf, Create Rockitten, Create Captain | B13 |
| Talk Captain - Flower, Timber, Candy; Destination - Flower, Leather, Paper, Candy, Timber | B25, B26 |
| Stop!, Stop 2! | `baseline/event/town-road-blocks` |
| My First Mon, My First Mon - Not Met | `baseline/event/dante-and-the-bins` |
| Rockitten, Lambert, Nut, Tweesher, Agnite; Chosen - (the same five) | `baseline/event/first-monster` |
| First Fight - Start, Win, Lose | `baseline/battle/first_fight_billie` |

## Looks like a fault upstream

- The names of two events are swapped: "Create Conileaf" makes the Rockitten and "Create Rockitten" the Conileaf. Nobody
  sees it.
- `Stop 2!` never ends, but nobody gets to it: `baseline/event/town-road-blocks`.

## Assets

Under upstream/mods/tuxemon/, with our copy in public/assets/maps/:

- gfx/tilesets/core_city_and_country, core_outdoor, core_set pieces, core_buildings, core_outdoor_water,
  core_outdoor_nature: copies with the same names, .png
- maps/spyder_paper_town.tmx: spyder_paper_town.json; its events are in
  public/assets/events/spyder_paper_town.yaml

These copies exist; they were not compared with upstream's.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_paper_town/capture.py
for state in not-met met bins free timber returned night captain yard swim swim-returned; do
  baseline/tools/run baseline/map/spyder_paper_town/states.py $state
done
```
