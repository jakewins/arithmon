---
feature: Item storage
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/pc_locker.py
  - tuxemon/states/pc.py
setup:
  map: spyder_bedroom
  tile: [4, 4]
  scale: 5
---

# Item storage

## Summary

The PC's locker: a list of lockers, then either the bag, to put items away, or a page with pictures in three
columns, to take them out. A small window asks how many.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** The list has one line, "LOCKER (T2-I13)": 2 types, 13 items (locker.png, locker-empty.png). Cancel leads
  to the world (`baseline/ui/pc`, B6).

### Putting away

- **B2** Confirm opens the bag as in `baseline/ui/bag`, all kinds of item in one list (bag.png). Cancel there leads
  back to the world (many, use).
- **B3** Confirm on an item asks "Select number": "- 1 +" and three lines of help (how-many-full.png). Right adds
  one and left takes one, from 1 to the number the player has. Up and down only make a sound. Confirm puts them
  away without a word and leads to the world. Cancel goes back to the bag (use).
- **B4** With one left of an item the number is still asked (use: "the last one").
- **B5** Items of the same kind are added together in the locker: 11 and 1 potions become 12 (use).

### Taking out

- **B6** A page headed "LOCKER (2 types - 13 items)" with three columns: a picture and "POTION x12" (items.png). It
  is sorted by name and fills the first column first (items-many-full.png). It scrolls (items-many-lower.png).
- **B7** The cursor stops on the picture and on the name. Confirm on the picture opens TAKE and DISBAND; on the name
  it does nothing (item-menu.png; use).
- **B8** TAKE asks the number, then says "You added 1 Tea into your bag!" and leads to the world (take.png,
  taken.png). DISBAND throws items away for good: "1 Potion have been disbanded." It asks the
  number too, but not whether the player is sure (use).
- **B9** CHANGE, to move items to another locker, appears only with a second locker. The campaign makes none (read).
- **B10** With 30 or more kinds in the bag nothing can be taken out: "Your bag is full, you cannot take any more from
  storage." This is also said when the item is of a kind the bag already has (bag-full.png; full-bag; the second
  part is read).

## Looks like a fault upstream

- **One item with a long name locks the whole locker.** With a "Technical Manual (Water)" in it, confirm on the
  locker does nothing, and none of the items can be taken out (long-name; error "widget width (580) exceeds column 2
  max width (422)"). The output lists every name that is too long. No `spyder` map, shop or monster gives one of
  them, so the player doesn't meet this.
- "1 Potion have been disbanded" is wrong English.
- The count "(T2-I13)" is hard to read.

## Notes

- With 99 of each, the longest name of an item in the campaign's bag still fits (items-many-full.png).

## Reproduce

```bash
for a in use many long-name full-bag; do baseline/tools/run baseline/ui/item-storage/capture.py $a; done
```
