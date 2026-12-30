---
feature: The PC's menu
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/pc.py
  - tuxemon/platform/const/sizes.py
  - mods/tuxemon/maps/spyder_bedroom.yaml
setup:
  map: spyder_bedroom
  tile: [4, 4]
  scale: 5
---

# The PC's menu

## Summary

A window in the middle of the screen with two to six lines. A line for storing or taking is there only when there
is something to store or take. Cancel does nothing here; LOG OFF closes it.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

The computer in the bedroom, with its sprite and event, is in `baseline/map/spyder_bedroom` (B8 to B12). The two
screens behind this menu are `baseline/ui/monster-storage` and `baseline/ui/item-storage`.

## Behavior

- **B1** Five maps open it with `access_pc player`: spyder_bedroom, spyder_paper_rival_bedroom, spyder_candy_cafe,
  spyder_timber_cafe and spyder_cathedral. Only the bedroom was opened here; the others are read, not seen.
- **B2** The lines come in this order (full.png; grow, full):

  | Line | Only when |
  | --- | --- |
  | PICK UP TUXEMON | a visible box holds a monster |
  | DROP OFF TUXEMON | the party has two or more |
  | PICK UP ITEM | the locker holds an item |
  | DROP OFF ITEM | the bag holds two or more kinds of item |
  | MULTIPLAYER | always |
  | LOG OFF | always |

- **B3** So a player with one monster, or one kind of item, is not offered to put it away (grow: "one monster",
  "one item"). With an empty bag, no party and nothing stored, two lines are left (nothing.png).
- **B4** Up and down go around and make the cursor sound. Left, right, cancel and menu do nothing (grow, full).
- **B5** Opening it makes the box "Kennel", shown as SHELTER, and the item box "Locker", if they are missing (grow).
- **B6** The four storage lines close this menu. Cancel in the next screen leads to the world, not back here (full).
- **B7** PICK UP ITEM with 30 or more kinds in the bag only says "Your bag is full, you cannot take any more from
  storage." and comes back to the menu (item-storage full-bag; `item-storage/bag-full.png`).
- **B8** MULTIPLAYER says "This feature is not yet implemented." and comes back to the menu. Cancel only finishes
  the text; confirm closes it (multiplayer.png; full).
- **B9** LOG OFF leads to the world (grow).

## Not usable or not wanted for `spyder`

- MULTIPLAYER does nothing at all.
- Upstream can also add a calendar and an email line. No PC in the campaign showed them (read in the source).

## Notes

- The menu says "Tuxemon", the box is called "Shelter", and the text after a catch says "kennel". It is one place.

## Reproduce

```bash
for a in grow full; do baseline/tools/run baseline/ui/pc/capture.py $a; done
```
