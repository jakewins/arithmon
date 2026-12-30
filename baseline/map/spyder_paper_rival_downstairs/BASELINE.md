---
feature: The ground floor of Billie's house
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_downstairs.tmx
  - mods/tuxemon/maps/spyder_paper_rival_downstairs.yaml
setup:
  map: spyder_paper_rival_downstairs
  tile: [1, 9]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# The ground floor of Billie's house

## Summary

11x12 tiles: a landing with two doors at the top, stairs down, and a living room with a TV and a package.
Nobody is at home.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The room looks like map.png, 176x192 pixels. It is 3 tiles higher than the screen, so the screen moves
  up and down with the player. No character is in it (output "npcs").
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 51 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_home` (output).

### Exits

Each needs the player to face the way in the table. The arrival is that of the driver output, "door".

| Exit | Facing | Leads to | Arrives at, facing |
|---|---|---|---|
| (0,11), (1,11), (2,11) | down | `spyder_paper_town` | (32,6), down |
| (0,3) | left | `spyder_paper_rival_office` | (6,3), left |
| (3,3) | right | `spyder_paper_rival_bedroom` | (0,3), right |

- **B4** The player arrives from the town at (1,11), facing up (`baseline/map/spyder_paper_town` B6), from the
  office at (0,3), facing right, and from the bedroom at (3,3), facing left (the "door" lines of those two maps).
- **B5** There is no door to the daycare. Only the scene of the package goes there
  (`baseline/event/billie-grandma-flashback`).

### Objects

A was pressed from each walkable tile in all four directions. Only this reacts (output "pressed A"):

| Object | Read from | What happens |
|---|---|---|
| TV, (4,7) and (5,7) | (4,8) and (5,8) facing up, (6,7) facing left | `baseline/event/billie-tv-flashback` |
| Package, (8,9) | (7,9) facing right, (8,8) facing down | `baseline/event/billie-grandma-flashback` |

- **B6** The package says "For Billie, from Grandma. Memories of Grandpa Bernard." once `billie_grandma` has any
  value (event "Package"), from the same two sides (output "with billie_grandma set").
- **B7** The stove, the fridge, the stools and the sofa say nothing (output "pressed A").

### Every event of the map

| Event | Here |
|---|---|
| Go Bedroom, Go Office, Go Outside | Exits |
| Flashback, Flashback Yes, Package | `baseline/event/billie-grandma-flashback` |
| TV, TV Yes | `baseline/event/billie-tv-flashback` |
| Default Template | `baseline/mechanic/flashback` B9, B19 |
| Route Music | B3 |

### Walkability in the other states

- **B8** `billie_grandma:yes` and `billie_tv:yes` last only as long as the two scenes, in which the player cannot
  walk. The default state is the only one to check.

## Notes

- walkability.json and reach.json were made before. `cut_off_by_npcs` lists (0,10), where the export put the player.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_stairs, core_indoor_floors, core_indoor_walls, core_set pieces. Ours are in public/assets/maps/ with the same names. They were not
compared.

## Reproduce

`baseline/tools/run baseline/map/spyder_paper_rival_downstairs/capture.py`
