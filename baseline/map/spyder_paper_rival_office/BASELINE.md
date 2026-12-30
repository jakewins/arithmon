---
feature: The office in Billie's house
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_office.tmx
  - mods/tuxemon/maps/spyder_paper_rival_office.yaml
setup:
  map: spyder_paper_rival_office
  tile: [5, 3]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# The office in Billie's house

## Summary

7x7 tiles with one door and a desk. The computer on the desk shows a haiku.

## Behavior

"Output" is what `capture.py` prints.

- **B1** The room looks like map.png, 112x112 pixels, black around it (haiku-1.png). No character is in it.
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 20 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_home` (output).
- **B4** The one exit is (6,3), with the player facing right. It leads to `spyder_paper_rival_downstairs` (0,3),
  facing right (output "door"). The player arrives at (6,3), facing left.
- **B5** A was pressed from each walkable tile in all four directions. Only (2,4), the middle of the desk, reacts,
  from (2,3) facing down and from (2,5) facing up, the same each time: "It's a haiku: From Rock to Kitten,
  Evolution's dance unfolds, Transformation blooms." (output "pressed A", "haiku"; haiku-1.png).
- **B6** The rest of the desk, the plants, the picture and the bin say nothing (output "pressed A").

### Every event of the map

Haiku: B5. Go Downstairs: B4. Route Music: B3.

## Notes

- `cut_off_by_npcs` in reach.json lists 12 tiles. No character is there: the export put the player at (0,3), in
  the way to them.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_walls, core_indoor_floors, core_set pieces, Office_interiors_shadowless_16x16. Ours are in public/assets/maps/ with the same names. They were not
compared.

## Reproduce

```bash
baseline/tools/run baseline/map/spyder_paper_rival_office/capture.py
baseline/tools/run baseline/tools/walkability.py spyder_paper_rival_office --verify
```
