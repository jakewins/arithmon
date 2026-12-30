---
feature: Monster storage
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/pc_kennel.py
  - tuxemon/boxes.py
  - tuxemon/event/actions/create_kennel.py
setup:
  map: spyder_bedroom
  tile: [4, 4]
  scale: 5
  party: rockitten 5, budaye 12, and more in some parts
---

# Monster storage

## Summary

First a list of boxes at the right of the screen, then the monsters of one box in three columns. A monster can be
picked, moved to another box or released, and its page and techniques can be opened. Putting one away uses the
party screen.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

### The list of boxes

- **B1** Taking and putting away both start with a list in a window at the right edge, one line for each visible
  box: its name and count, "SHELTER: 3/30" (boxes-one.png, boxes-full.png, boxes-more.png). There is always this
  list, also with one box.
- **B2** Boxes are in the order they were made, not by name. The world shows at the left (boxes: "boxes-more").
- **B3** Taking from an empty box says "This shelter is empty, there are no monsters to take." and stays on the list
  (box-empty.png). Putting into a full box says "This shelter is full." and stays (kennel-full.png; full).
- **B4** Cancel leads to the world (few, full).

### The monsters of a box

- **B5** A full page: the name and count at the top left, then three columns. Each monster has its front picture,
  "Lv.11", a green bar with the health in percent, and its name in capitals (few-full.png). A fainted one has an
  empty bar with "0.0 %".
- **B6** Monsters are sorted by slug, not by when they came. They fill the first column first, then the second and
  the third: 30 monsters are ten rows (many-full.png, many-lower.png).
- **B7** Two rows and a half fit. The page scrolls with the cursor, with a bar at the right (many-lower.png).
- **B8** Each monster has two places for the cursor: the picture, with a thin frame, and the name. Down goes from
  picture to name to the next picture, and makes the cursor sound. Left and right change the column without a
  sound (few).
- **B9** Confirm on the picture opens a small menu in the middle (few-menu.png; few, party-full, two):

  | Line | Only when | What it does |
  | --- | --- | --- |
  | PICK | the party has fewer than six | "You added Nut into your party!", then the world |
  | MOVE | there is another visible box with room | a list of the other boxes (move-to.png) |
  | RELEASE | always | NO and YES, with the cursor on NO |

- **B10** Release: YES says "Agnite has been released." and leads to the world. Cancel goes back one menu
  (few-release.png; few). There is no word about which monster is meant while NO and YES are open.
- **B11** Move with one other box moves at once, without a question or a word, and stays on the page (two). With
  two or more others the player picks the box, and then lands in the world (boxes).
- **B12** Confirm on the name opens INFO and TECH: the monster's page and its techniques, as in
  `baseline/ui/monster-info` and `baseline/ui/monster-moves`. Cancel there comes back to this page (few).
- **B13** Cancel on the page leads to the world, not to the list of boxes (party-full, many).
- **B14** With six in the party the menu has only RELEASE. There is no swap: the player must first put one away
  (party-full.png; `baseline/mechanic/full-party`, B6).

### Putting one away

- **B15** After the box, the party screen opens as in `baseline/ui/party`. Confirm puts the monster away at once,
  without a question or a word, and leads to the world. Cancel leads to the world too (drop-off.png; drop-off).
- **B16** The last monster that can fight is grey in this list and the cursor skips it. Fainted ones can be put away
  (last.png; last: "enabled": false for Rockitten).
- **B17** With one monster in the party the PC does not offer to put one away (drop-off: "one left").
- **B18** A stored monster keeps its health and its held item. Storage does not heal (drop-off: "Rockitten 5 feather").

## Looks like a fault upstream

- **After a move with one other box, the page still shows the moved monster and the old count** (two-moved.png:
  "SHELTER: 3/30" with Agnite). Moving it again does nothing and logs an error "Kennel doesn't exist or agnite
  isn't in the Kennel box" (two).
- The limit that `create_kennel` can set for a box is not used. A box for three took four and says "4/30", and MOVE
  still offers it (boxes: "boxes-over"). No box in the campaign has a limit of its own.
- The heading touches the top edge, and the scrolled pictures go under it (many-lower.png).
- The page does not check whether a released monster is the player's last able one. That can't matter, because the
  party always keeps one (B16, B17).
- Release loses the held item (read in the source, seen for the party in `baseline/ui/party`).

## Not usable or not wanted for `spyder`

- SWAP, a fourth line, appears only when the item Drone opens this page. No map, shop or monster in the campaign
  gives that item (searched in the data).
- An infected monster can't be put away. The text for it is empty in English (read; the rule belongs to 0281).

## Notes

- The longest name, 15 times W, fits its column (many-full.png). So does "Lv.100".
- Box names longer than "SHELTER" occur when a full shelter is renamed: see `baseline/mechanic/full-party`, B8.

## Reproduce

```bash
for a in few many party-full two boxes drop-off last full; do
  baseline/tools/run baseline/ui/monster-storage/capture.py $a
done
```
