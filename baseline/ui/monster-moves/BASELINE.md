---
feature: The page with a monster's techniques
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/monster_moves.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 5], [budaye, 12]]
  scale: 5
---

# Techniques page

## Summary

TECH in the party opens a page with the monster, its techniques, and the facts of the chosen technique below.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** At the top "1. ROCKITTEN" with the number of the tuxepedia; the picture on the left; the techniques in
  capitals on the right, the newest last, 12 pixels apart. With five or more it is 9 pixels
  (one-full.png, moves-6-full.png).
- **B2** Below, for the chosen technique: an accuracy bar with the number in it, an icon for the range (MELEE, RANGD)
  with "Power 150%", and a potency bar. Potency 0 has no bar (one-full.png, moves-4-full.png).
- **B3** On the right are icons for the types, and above them one for the speed. The description is at the bottom, in
  up to four lines.
- **B4** Up and down choose a technique, go around at the ends and make the cursor sound. The facts change at once
  (few, many; next.png, next-second.png).
- **B5** Right shows the next monster and left the one before, around at the ends, with the cursor at the first
  technique again. This is silent (few).
- **B6** Confirm does nothing. Cancel and the menu key go back to the party, with the cursor on the monster that the
  page was opened for, not on the one shown last (few).
- **B7** The order of the techniques cannot be changed here, and none can be forgotten.

## Looks like a fault upstream

- "TEN THOUSAND FEATHERS" loses its last letter at the right edge; names of 18 letters touch the arrows icon
  (moves-4-full.png). These are the longest names in the game.
- With six techniques the last one touches the red border (moves-6-full.png). A monster learns four; more only come
  from held items.
- A description of four lines, like that of Power Theft, reaches the lower edge (moves-4-second.png).
- A name of 15 wide letters runs into the pattern of the title bar (moves-4-full.png).

## Notes

From source, not observed: when a monster must forget a technique, the same page opens, and confirm chooses.

## Assets

- `mods/tuxemon/gfx/ui/background/tech_info.png`
- `mods/tuxemon/gfx/ui/icons/range/`
- `mods/tuxemon/gfx/ui/icons/speed/`
- `mods/tuxemon/gfx/ui/icons/element/*_type_small.png`

## Reproduce

```bash
for part in few many; do baseline/tools/run baseline/ui/monster-moves/capture.py $part; done
```
