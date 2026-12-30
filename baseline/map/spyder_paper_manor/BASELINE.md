---
feature: The manor in Paper Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_manor.tmx
  - mods/tuxemon/maps/spyder_paper_manor.yaml
setup:
  map: spyder_paper_manor
  tile: [6, 6]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# The manor

## Summary

One room of 10x8 tiles with one door. Princeton lives there and talks about the family.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The room looks like map.png, 160x128 pixels, black around it.
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 49 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_cathedral_theme` (output).
- **B4** The one exit is (6,7), with the player facing down. It leads to `spyder_paper_town` (10,13), facing down
  (output "door"). The player arrives at (6,7), facing up (`baseline/map/spyder_paper_town` B6). The rug is wider,
  but only that tile is a door.
- **B5** Princeton (`spyder_papermanor_princeton`) stands at (1,5), facing right, and does not move (output "npcs",
  "10 s later").
- **B6** The player can talk from (1,4), (0,5) and (1,6). The table is on the fourth side. Princeton turns to the
  player and stays that way (output "pressed A", "princeton", "10 s later").
- **B7** The text is the same each time: "I have two sons and a niece. The first is a sailor, and last year he went
  to the Archipelago." / "The second is a Captain and he transports people. My niece is playing outside."
  (princeton-1.png, princeton-2.png).
- **B8** A was pressed from each walkable tile in all four directions. Nothing else reacts: not the kitchen, the
  bed, the table, the plants or the picture (output "pressed A").

### Every event of the map

Create Princeton: B5. Talk Princeton: B6, B7. Go Outside: B4. Route Music: B3.

## Notes

- `cut_off_by_npcs` in reach.json lists (1,5), where Princeton is, and (0,3), where the export put the player.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_floors, core_indoor_walls, core_set pieces. Ours are in public/assets/maps/ with the same names. They were not
compared.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_paper_manor/capture.py
baseline/tools/run baseline/tools/walkability.py spyder_paper_manor --verify
```
