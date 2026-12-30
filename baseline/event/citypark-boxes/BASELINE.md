---
feature: The five item boxes of the City Park
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_citypark.tmx
  - mods/tuxemon/db/npc/spyder_citypark_npcs.yaml
setup:
  map: spyder_citypark
  tile: each open tile beside a box
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# The five boxes of the City Park

## Summary

Each box is a character that looks like a box. A opens it, the name of the item appears in the middle of the screen, and the box
is gone for good.

The output is what `capture.py` prints.

## Behavior

- **B1** The boxes, and the tiles from which A opens them (output "can stand" and the lines below it):

  | Box | Tile | From | Text | Gives | Variable set to `yes` |
  |---|---|---|---|---|---|
  | 1 | (16,3) | (17,3), (16,4) | "Potion" | 1 potion | `citypark_potion1` |
  | 2 | (19,15) | (20,15), (19,16) | "Potion" | 1 potion | `citypark_potion2` |
  | 3 | (2,6) | (2,5), (3,6), (2,7) | "Restoration" | 1 restoration | `citypark_restoration` |
  | 4 | (2,16) | (3,16), (2,17) | "Tuxeball" | 1 tuxeball | `citypark_cd1` |
  | 5 | (7,24) | (7,23), (8,24), (7,25) | "Tuxeball" | 1 tuxeball | `citypark_cd2` |

- **B2** The text is only the name, centered in a box in the middle of the screen (potion1-1.png, restoration-1.png, cd1-1.png).
  There is no sound.
- **B3** The item comes and the box goes when the text is closed. The player can then walk over the tile, and A does nothing there
  (output "walks on it", "again").
- **B4** A box that was opened is not there after leaving the park and coming back (output "after leaving and coming back").
- **B5** Before that, they look like potion1-before.png, potion2-before.png, restoration-before.png, cd1-before.png and
  cd2-before.png.
- **B6** All five can be reached from Route 2 without a battle against a trainer (worked out from walkability.json).

## Assets

- The sprite is `sprite_name` of the five characters in db/npc/spyder_citypark_npcs.yaml.

## Reproduce

```bash
baseline/tools/run baseline/event/citypark-boxes/capture.py
```
