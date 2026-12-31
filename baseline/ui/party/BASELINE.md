---
feature: The party, from TUXEMON in the pause menu
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/monster_menu.py
  - tuxemon/entity/party.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 5], [budaye, 12], [lambert, 20], [nut, 7], [agnite, 9], [tweesher, 3]]
  scale: 5
---

# Party

## Summary

Six slots on the right, the chosen monster and its six values on the left. Confirm opens a small menu to look at the
monster, change the order, sort, give an item or release it.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape). The page with levels and distances is another screen: `baseline/ui/player-card`.

## Behavior

- **B1** There are always six slots. An empty one is a grey frame (one.png). A filled one is blue and the chosen one
  green, with an arrow on its left.
- **B2** A slot shows the name with ♀ or ♂ (nothing for a monster without gender, like Nut), "Lv 5" below it, and a
  bar for the health on the right. The small moving picture stands to the right of the slot (six-full.png).
- **B3** On the left: the picture, which goes up and down slowly, and below it HP as "now/most", Armor, Dodge, Melee,
  Ranged and Speed (six-full.png, six-second.png).
- **B4** The largest numbers fit: "550/550" and three digits at level 100 (six-full.png).
- **B5** Up and left go to the slot before, down and right to the next one, and around at the ends. Empty slots are
  skipped. Each move makes the cursor sound (six; one: nothing to move to, and no sound).
- **B6** Cancel goes back to the pause menu, on TUXEMON (one).

### The menu of a monster

- **B7** Confirm on a slot makes the select sound and opens a window in the middle: INFO, TECH, and with more than one
  monster also MOVE, SORT, RELEASE (one-menu.png, six-menu.png). Up and down go around; cancel closes only this window.
- **B8** INFO opens `baseline/ui/monster-info` and TECH `baseline/ui/monster-moves`. After them the slots are there,
  not this window (six: "info ->", "tech ->").
- **B9** MOVE takes the monster along with the cursor: each arrow swaps it with its neighbour, and confirm puts it
  down. Nothing on the screen says that a monster is being moved (move.png; move).
- **B10** The order is that of the party, and it survives a save (move: "in and out of a save").
- **B11** SORT offers LEVEL, HIT POINTS, NAME, ID (sort.png). Level sorts from low to high, hit points by the part that
  is left from full to empty, name by the alphabet, ID by the number in the tuxepedia. The window stays open after a
  choice; cancel goes back one window at a time (sort).
- **B12** RELEASE asks "Are you sure you would like to release ROCKITTEN?" with NO, where the cursor is, and YES. Here
  cancel does nothing. NO goes back to the slots (release.png; release).
- **B13** YES says "LAMBERT has been released.", which only confirm closes. The monster is gone, and the cursor moves
  up if it was on the last one (released.png; release).
- **B14** The only monster cannot be released, because the entry is not there (one-menu.png).

### Items to hold

**Not in the campaign.** Only 12 items can be held, and no map, shop, trainer, wild monster or fishing list of the campaign has one of them
(STORY-0282, journal). So the player never sees B15 to B18, and we do not build them.

- **B15** EQUIP is there if the bag has an item that a monster can hold; it opens the bag with only those
  (equip-menu.png, equip.png). The item leaves the bag and shows beside the name (held.png; items).
- **B16** UNEQUIP is there if the monster holds an item, and puts it back in the bag (items: "unequipped").
- **B17** SWAP ITEM is there if another monster holds something. It lists those monsters and swaps, also if this one
  holds nothing (swap-menu.png, swap.png; items: "swapped").
- **B18** With all of them the window has 7 lines: INFO, TECH, UNEQUIP, EQUIP, MOVE, SORT, RELEASE (items).

## Looks like a fault upstream

- **Cancel during a move** closes the screen but keeps the monster "in hand". When the player opens the party again
  and only looks, the first arrow mixes up the order (move: "open it again, and only look").
- **The last monster that can fight can be released**, if a fainted one stays. When the menus close, the player is taken
  to the last place of healing with a healed party, as after a lost battle (last; `baseline/event/whiteout`).
- **EQUIP on a monster that already holds an item destroys the old item**: the feather is in neither place
  (items: "equipped another").
- **RELEASE takes the held item with it** (items: "released with an item").
- A name of 15 wide letters runs under the health bar, and its ♀ stands on the bar (six-full.png). The longest name in
  the game has 12 letters and fits.
- The level line touches the lower edge of the slot (six-full.png).

## Notes

- From source, not observed: a status shows as an icon beside the name, and a held item moves to the right of it.
- The list for choosing a monster in a battle or for an item is in `baseline/ui/choose-monster` and `baseline/ui/bag`.

## Assets

- `mods/tuxemon/gfx/ui/monster/{empty,filled,active}_monster_slot_{border,bg}.png`
- `mods/tuxemon/gfx/ui/monster/monster_menu_bg.png`

## Reproduce

```bash
for part in one six move sort release last items; do baseline/tools/run baseline/ui/party/capture.py $part; done
```
