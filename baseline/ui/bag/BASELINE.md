---
feature: The bag, in the world and in a battle
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/item_menu.py
  - tuxemon/item/controller.py
  - tuxemon/item/filter.py
  - tuxemon/item/sorter.py
  - tuxemon/states/combat_menus.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 20], [budaye, 20]]
  items: {tuxeball: 5, potion: 3, revive: 1, restoration: 1, cureall: 1, tea: 1, friendship_scroll: 1, book_wishes: 1, boost_ranged: 1, tm_blossom: 1, miaow_milk: 1, super_potion: 2, imperial_potion: 1, sledgehammer: 1, fishing_rod: 1}
  scale: 5
---

# The bag

## Summary

BAG in the menu lists the items, eleven to a page, with a backpack on the left and the description below.
In a battle, ITEM opens the same screen but lists only what can be used now.

## Behavior

"Output" is what `capture.py` prints, "battle output" is from the run with `battle`. Items are added in
the order of `setup`.

### Screen

- **B1** Picture at the top left, backpack below it, list in the lilac panel on the right, description over
  the full width in the blue panel at the bottom, page as "1/2" at the bottom right of the list (page1.png).
- **B2** A row reads "Potion x 3": name, space, x, space, count. A black triangle marks the row (page1.png).
- **B3** The picture and the description are those of the marked item (page1.png, page2.png).
- **B4** A page holds 11 items, in the order the player got them. Each page is sorted by itself: potions
  first, then utilities, each by name without regard to case (output "page 1", "page 2"). So Imperial
  Potion, the 12th visible item, is first on page 2 and not among the potions of page 1.
  Page 1: Cureall, Potion, Restoration, Revive, Super Potion, Tea, Book of Wishes, Boost Ranged, Miaow Milk,
  TM: Blossom, Tuxeball. Page 2: Imperial Potion, Fishing Rod, Sledgehammer.
- **B5** Friendship Scroll is not in the list, though the player has it (output "page 1", "page 2").
- **B6** Up from the first row goes to the last and down from the last to the first (output "up from", "down
  from"). Right and left turn the page, and do nothing past the last and first page (output "left on page
  1", "right on page 2").
- **B7** With only a hidden item left, BAG is still in the menu. The list is empty and shows "1/1" (output
  "empty bag"; empty.png).
- **B8** With no items at all, the menu has no BAG. From source, not observed: tuxemon/world/manager.py:216.

### Use in the world

- **B9** An item that helps no monster gives "Potion cannot be used on any of your Tuxemon right now." and
  the bag stays open. The same for Revive, Tuxeball and Miaow Milk (output "refuse"; refused.png).
- **B10** An item that is not for the world gives "Boost Ranged cannot be used here!"; the same for Book of
  Wishes (output "refuse"). B9 is tested before B10, so Tuxeball gives the text of B9.
- **B11** Otherwise a box offers USE and CANCEL (output "confirm"; confirm.png). CANCEL goes back to the bag
  and uses nothing (output "after cancel").
- **B12** USE opens the monster screen. Monsters that the item cannot help are not selectable and the cursor
  skips them (output "targets", "cursor after down"; target.png).
- **B13** Choosing one closes the bag and the menu and shows "It worked!" in the world. After that the player
  can walk (output "after use", "after the dialog"; used.png).

### Use in a battle

- **B14** ITEM lists only items that are for battles and that help some monster now: with a healthy party
  Boost Ranged and Tuxeball, with a hurt monster also Cureall, Imperial Potion, Potion, Restoration and Super
  Potion (battle output "battle, full HP", "battle, hurt"; battle.png).
- **B15** There is no USE box. The item opens the monster screen at once (battle output "battle targets").
- **B16** Leaving the monster screen goes back to the battle menu, not to the bag (battle output "battle,
  after cancel").

## Assets

Under upstream/mods/tuxemon/: gfx/ui/item/item_menu_bg.png and gfx/ui/item/backpack.png for the screen,
gfx/items/*.png for the pictures. We had none of the first two and one of the last.

## Reproduce

```bash
baseline/tools/run baseline/ui/bag/capture.py
baseline/tools/run baseline/ui/bag/capture.py battle
```
