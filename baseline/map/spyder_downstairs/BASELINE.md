---
feature: The room below the player's bedroom
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_downstairs.tmx
setup:
  map: spyder_downstairs
  tile: [4, 5]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# Downstairs

## Summary

A room of 9x7 tiles with the stairs, the front door, Mom, a sign and a TV. No variable changes anything here but
what Mom says.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The room looks like map.png: 144x112 pixels, black around it (sign-1.png).
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 40 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_home`, and it goes on without a break from the bedroom (output "on arrival", "door";
  `baseline/mechanic/music` B2).

### Exits

- **B4** Stepping on the stairs at (0,1) leads to `spyder_bedroom` (8,2), facing down. The only way onto them is
  up from (0,2). The player arrives from the bedroom at (0,2), facing down (output "door"; walkability.json).
- **B5** The front door at (4,6) leads to `spyder_paper_town` (10,7), facing down, but only to a player who faces
  down on it. A player who steps onto it from the side stays in the room until the down key is pressed (output
  "on the door tile", "then down"). The player arrives from the town at (4,6), facing up
  (`baseline/map/spyder_paper_town` B6).

### Mom

- **B6** Mom (`spyder_papertown_mom`) appears at (5,5) each time the player comes in, and wanders (output "on
  arrival"). Her walk is in `baseline/npc/spyder_papertown_mom`, her lines in `baseline/event/mom-later-lines`.

### Objects

A was pressed from each walkable tile in all four directions, with Mom away. Only this reacts, the same each time:

| Object | Read from | Text |
|---|---|---|
| Sign, (1,1) | (1,2) facing up | "Home sweet home!" (sign-1.png) |
| TV, (1,4) | (1,5) facing up | "What's on TV? A prom queen is breaking her tiara into pieces and handing it out." (tv-1.png) |

- **B7** The TV reacts from below only. From (0,4), (2,4) and (1,3) it says nothing, and the sign has no other side
  (output "pressed A").
- **B8** The kitchen, the fridge, the bins, the table and the sofa say nothing (output "pressed A").

### Every event of the map

| Event | Here |
|---|---|
| Go Upstairs, Go Outside | B4, B5 |
| Home Sign, Watch TV | Objects |
| Create Homemaker | B6 |
| Talk mom1 to mom6 | `baseline/event/mom-later-lines` |
| Play Music | B3 |

## Notes

- walkability.json and reach.json were made before. `cut_off_by_npcs` lists (5,4), where Mom was at that moment.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_stairs, core_indoor_floors, core_indoor_walls, core_set
pieces. Ours are in public/assets/maps/ with the same names. They were not compared.

## Reproduce

`baseline/tools/run baseline/map/spyder_downstairs/capture.py`
