---
feature: Save and load screens, and the title's entries for saves
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/save_and_load.py
  - tuxemon/states/start.py
  - tuxemon/save_system/save_manager.py
  - tuxemon/ui/save_slot_renderer.py
  - tuxemon/event/actions/save_game.py
  - tuxemon/config.py
setup:
  map: spyder_paper_town
  tile: [14, 8]
  variables: {}
  party: [[rockitten, 5]]
  name: 15 letters W for "save", Red for the others
  scale: 5
---

# Save and load screens

## Summary

The world menu has SAVE and LOAD. Both open a window with six slots on two pages of three. An empty slot
is saved to at once. A used slot asks to overwrite, keep or delete. The title has Load, and Autosave if
there is one.

## Behavior

"save", "load", "problems", "sounds" and "damaged" are the outputs of the runs of `capture.py`. Slots count from 1 here;
`selected` in the output counts from 0.

- **B1** The world menu has SAVE and then LOAD, also if there are no saves (save: "world menu").
- **B2** SAVE opens a window in the middle, over the world menu. It is at (14,22) and 229x101 pixels, and grows
  to that size in 0.2 s. Each slot is 205x24 pixels, and they are 29 pixels apart (save: "rects";
  save-empty.png).
- **B3** There are six slots on two pages. The bottom right shows "1/2" or "2/2" (save-empty.png, save-page-2.png).
- **B4** An empty slot shows "Empty Slot" (save-empty.png).
- **B5** A used slot shows, from left to right: "Slot 2"; a picture of the map without menus, 43x24 pixels; and
  the player's name above the time, as in "2024-04-15 12:00". A name of 15 letters fits (save-used.png).
- **B6** The cursor starts at slot 1, also if other slots are used (save: "one used"; load: "slot 3 used").
- **B7** Up and down go around within the page (save: up, up, up from slot 1 gives 3, 2, 1).
- **B8** Right goes to the first slot of page 2, and left to the first slot of page 1. With no page on that side,
  left does the same as up, and right the same as down (save: right gives 4; down, right give 5, 6; left, left
  give 1, 3).
- **B9** Cancel closes the screen. The world menu is there with the cursor on the option that was chosen (save: b).
- **B10** Confirm on an empty slot saves at once and closes the screen. A box at the bottom says "Saved!" with
  all its text at once, over the world menu (saved.png). Only confirm closes the box; cancel does nothing. Then the
  world menu is there, with the cursor on SAVE (save: "after Saved!").
- **B11** Confirm on a used slot opens a small window in the middle with OVERWRITE, KEEP and DELETE. The cursor is on
  OVERWRITE, and up and down go around (save: "question"; question.png).
- **B12** OVERWRITE saves to the slot, as in B10. KEEP and cancel go back to the slots with the cursor on the
  same slot; the save does not change (save: "keep", "overwrite").
- **B13** DELETE removes the save without another question and goes back to the slots. The cursor is on the first
  slot of the page (save: "delete"; deleted.png).
- **B14** If the write fails, the box says "There was a problem saving!" and the old save in the slot does not
  change (problems: "slot 1 is as before"; save-failure.png).
- **B15** LOAD opens the same window. The cursor cannot go to an empty slot, but it starts at slot 1 also if that
  is empty. Confirm does nothing there (load: "slot 3 used": a, down gives 3, up stays at 3).
- **B16** The load screen counts pages by the number of used slots: "1/1" for up to three saves, "2/2" for more
  (load-one.png, load-page-2.png).
- **B17** So a save that is alone in slot 4 cannot be loaded: the screen has one page, with three empty slots
  (problems: "only slot 4 used"; load-slot-4.png). This looks like a bug.
- **B18** LOAD without any save stops upstream with `IndexError` (problems: "load without saves"). This looks like a
  bug.
- **B19** LOAD with a file that is not valid stops upstream with `RuntimeError` (problems: "load with a damaged
  slot 4"). This looks like a bug. SAVE does the same (damaged text save).
- **B25** Other faults in the file of one slot (damaged <kind> load). Without the player's part or without its monsters
  LOAD stops with `KeyError`. With a map that does not exist the slot looks good, and confirm on it stops with
  `OSError`. A version number that is higher than upstream's is ignored, and the save loads; so does one with an empty
  party. No text tells the player anything. The file does not change in any of these cases.
- **B20** The title has Load at the top, with the cursor on it, if a slot from 1 to 6 is used. Without saves it
  starts with New Game (title-autosave.png; load: "title with only an autosave").
- **B21** With an autosave the title also has Autosave, below Load. An autosave alone gives neither of the two
  (load: "title with an autosave", "title with only an autosave").
- **B22** Load on the title opens the same load screen over the title's background, and cancel goes back to the title
  (title-load.png; load: b).
- **B23** The autosave is not in the save screen or the load screen (load: "title with an autosave" has the
  file, and the load screen after it lists only slots 1 to 6).
- **B24** `sound_menu_select` plays when the cursor moves in the slots or the question, and for confirm on a
  slot. Turning the page, cancel, an answer to the question and closing "Saved!" are silent (sounds).

## Assets

- `mods/tuxemon/gfx/borders/borders.png`: `public/assets/ui/borders/borders.png`
- `mods/tuxemon/gfx/arrow.png`: `public/assets/ui/arrow.png`

## Reproduce

```bash
for part in save load problems sounds; do baseline/tools/run baseline/ui/save-and-load/capture.py $part; done
for kind in text newer no-party empty-party no-map no-player; do baseline/tools/run baseline/ui/save-and-load/capture.py damaged $kind load; done
baseline/tools/run baseline/ui/save-and-load/capture.py damaged text save
```
