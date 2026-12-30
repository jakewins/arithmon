---
feature: Pause menu
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/world_menus.py
  - tuxemon/world/manager.py
  - tuxemon/world/menu_flags.py
  - tuxemon/event/actions/menu.py
  - tuxemon/event/actions/quit_world.py
  - tuxemon/event/actions/set_mission.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  scale: 5
---

# Pause menu

## Summary

The menu key opens a white column on the right, over the map. It has five entries at the start of the game and nine
later in the campaign. The entries are spread over the whole height.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** Without monsters and items: PLAYER, SAVE, LOAD, OPTIONS, EXIT (start.png).
- **B2** TUXEMON comes with the first monster, BAG with the first item, also if the item does not show in the bag
  (start: "a monster", "friendship_scroll").
- **B3** With everything: TUXEPEDIA, TUXEMON, BAG, NU PHONE, PLAYER, SAVE, LOAD, OPTIONS, EXIT (full.png).
- **B4** TUXEPEDIA comes with the item `app_tuxepedia` (Cotton café) and is always first. NU PHONE comes with the item
  `nu_phone` (Cotton Town) and is always the fourth line. So it is below PLAYER without the tuxepedia and above PLAYER
  with it (start: the last two lines).
- **B5** The column slides in from the right in about 5 frames, and grows with the longest word: its left edge is at
  191 with TUXEPEDIA and at 195 without (full: "left edge"; start.png). The text starts 10 pixels from the edge.
- **B6** The cursor starts at the first line each time the menu opens. After a screen that was opened from the menu it
  is on the line of that screen (full).
- **B7** Up and down go around with the cursor sound. Left and right do nothing. Opening, closing and confirm are
  silent (full).
- **B8** Cancel and the menu key both close the menu (full).
- **B9** Each entry opens a screen above the menu, and cancel there comes back to the menu: TUXEPEDIA
  (`baseline/ui/journal`), TUXEMON (`baseline/ui/party`), BAG (`baseline/ui/bag`), PLAYER (`baseline/ui/player-card`),
  SAVE and LOAD (`baseline/ui/save-and-load`, STORY-0405), OPTIONS (`baseline/ui/options`), NU PHONE (STORY-0265).
- **B10** EXIT goes to the title at once: no question, and what was not saved is lost (after-exit.png; exit).
- **B11** The world stands still behind the menu: a monk of Cotton Town who walks about did not move in 30 seconds
  (keys). The animated tiles go on (full.png, start.png: the sign).
- **B12** The menu opens during a step. While an event has locked the controls, the menu key does nothing
  (keys: `SinkState`).
- **B13** The action `menu` can hide TUXEMON, BAG, PLAYER, SAVE and LOAD, alone or in sets (hidden). OPTIONS, EXIT,
  TUXEPEDIA, NU PHONE and MISSIONS stay (hidden; missions: "disable"). No map of this campaign uses it.

### Missions

- **B14** MISSIONS never appears in upstream. The entry needs a mission in the player's list, `set_mission` only looks
  at missions that are already in the list, and nothing puts one there (missions: "after set_mission").
- **B15** Put in by hand, the entry is between PLAYER and SAVE, and the ten lines fit (missions-by-hand.png). It opens
  a window with one line for each mission and its progress: "1. Book Wishes 1 (33.3%)" (missions-by-hand-list.png).

## Looks like a fault upstream

- B14: the whole mission screen cannot be reached.
- `menu reset` hides TUXEMON, BAG and PLAYER, although its text says that it clears all flags (hidden: "reset").
- NU PHONE does nothing without an app; it logs an error about rows (full: "nu phone", errors). In the campaign the
  phone comes with two apps, so a player does not see this.
- LOAD without a save stops the game: `baseline/ui/save-and-load`, B18.

## Notes

`STORY-0275` needs a decision: upstream shows the wanted order and screens, but never the mission itself.

## Assets

- `mods/tuxemon/gfx/borders/borders.png`
- `mods/tuxemon/gfx/arrow.png`

## Reproduce

```bash
for part in start full keys hidden missions exit; do baseline/tools/run baseline/ui/pause-menu/capture.py $part; done
```
