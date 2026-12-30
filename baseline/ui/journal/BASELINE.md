---
feature: Tuxepedia: the list of numbers, the list of monsters, and what counts as known
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/journal_choice.py
  - tuxemon/states/journal_state.py
  - tuxemon/states/journal_info.py
  - tuxemon/tuxepedia/manager.py
  - tuxemon/event/actions/set_tuxepedia.py
  - tuxemon/event/conditions/has_tuxepedia.py
  - mods/tuxemon/db/item/app_tuxepedia.yaml
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: []
  items: {app_tuxepedia: 1}
  scale: 5
---

# Tuxepedia

## Summary

Three screens: 20 ranges of numbers, a page of 20 monsters, and the page of one monster. A seen monster shows its name
and picture; the facts come when it is caught.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape). The third screen, opened by `open_journal`, is in `baseline/ui/monster-info`.

## Behavior

### Ranges

- **B1** TUXEPEDIA in the pause menu lists "ID 1–20" to "ID 381–393" in two columns of ten. A range with nothing known
  is grey and the cursor skips it (some-full.png, most-full.png).
- **B2** On the left: FEATURED is the number of caught monsters, STUBS of those only seen, MISSING of the rest. There
  are 393 in all (some: 3, 3, 387).
- **B3** Up and down go through the known ranges with the cursor sound, and around at the ends. Left and right go to the
  other column, silently (some, most).
- **B4** With nothing known all is grey and there is no cursor; only cancel and menu do something, and both close it
  (empty.png; empty).

### A page of 20

- **B5** An unknown monster is "2. -----" in grey. A seen one is "1. Rockitten". A caught one has a blue line under it
  and a ball after the name (page-1-full.png).
- **B6** Down and up go through the known ones, with the cursor sound. Down on the last one opens the next page with the
  cursor on its first known monster; up on the first one opens the page before with the cursor on its last known one.
  Right and left turn the page. Turning is silent, goes around at the ends, and does not skip pages where nothing is
  known (nothing-known.png, last-page.png; some, most: "page 21").
- **B7** Cancel goes back to the ranges, with the cursor on the range that was opened (some).

### One monster

- **B8** Confirm opens its page. If it was only seen, the page shows picture, name, weight, height, shape and number.
  Species, types, description and evolution are "-----", and there is no icon of the type (seen-full.png).
- **B9** A caught one shows all (caught.png).
- **B10** Right and down go to the next known monster, left and up to the one before, around at the ends and over the
  pages (some: "now").
- **B11** Confirm and cancel go back to the list, with the cursor on the monster that was opened there, not on the one
  shown last (some).
- **B12** A page from `open_journal` shows all facts, and its arrows do nothing (actions: "open_journal").

### What counts as known

- **B13** `set_tuxepedia` takes "seen" or "caught". A caught monster never goes back to seen (actions).
- **B14** `has_tuxepedia player,x,seen` is false for a caught monster; seen and caught exclude each other (actions).
- **B15** Other labels stop the action with `ValueError` (actions).

## Looks like a fault upstream

- Long names in the right column are cut off at the edge of the screen: "111. Ghostee" for Ghosteeth, and its ball is
  gone too (most-page-6-full.png). It happens on 19 of the 20 pages, mostly from number 100 on (most: "outside").
- On a seen monster "------TYPE" has one dash more than the others, from "-----" and "-Type" (seen-full.png).

## Notes

- `spyder` uses `has_tuxepedia` once, in Cotton Tunnel (Drokoro), and `set_tuxepedia` in the last dojo floor.
- From source: 18 of the 411 monster files have no number above 0, and they are not in the list.

## Assets

- `mods/tuxemon/gfx/ui/background/tux_choice.png`
- `mods/tuxemon/gfx/ui/background/tux_generic.png`
- `mods/tuxemon/gfx/ui/background/tux_info.png`

## Reproduce

```bash
for part in empty some most actions; do baseline/tools/run baseline/ui/journal/capture.py $part; done
```
