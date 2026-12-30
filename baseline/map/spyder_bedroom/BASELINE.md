---
feature: The player's bedroom
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_bedroom.tmx
  - mods/tuxemon/maps/spyder_bedroom.yaml
  - tuxemon/computer.py
  - tuxemon/states/pc.py
setup:
  map: spyder_bedroom
  tile: [4, 4]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5], [budaye, 5]]
---

# The bedroom

## Summary

A room of 9x7 tiles with one exit, the stairs. The bed and the computer react. Nothing else does. The question
and the advert of a new game are in `baseline/event/bedroom-advert`.

## Behavior

"Output" is what `capture.py <room|kernel|pc>` prints.

- **B1** The room looks like map.png: 144x112 pixels, black around it. No character is in it (output room).
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 39 reachable tiles, with no difference (reach.json, `verified`). The player can stand on the red seat at
  (3,2).
- **B3** The music is `music_home`. It goes on without a break to the room below (output room;
  `baseline/mechanic/music` B1, B2).

### Exit

- **B4** Stepping on the stairs at (7,2) leads to `spyder_downstairs` at (0,2), facing down. Only (8,2) is next
  to it on foot, so the step is always to the left. No key press is needed (output "door"; walkability.json).
- **B5** The player arrives at (8,2), facing down, from below (`baseline/map/spyder_downstairs` B4), and at (3,4)
  from the scoop (`baseline/event/scoop-queue`).

### Objects

A was pressed from each tile where the player can stand, in all four directions. Only this reacts:

| Object | Read from | What happens |
|---|---|---|
| Bed, (0,2) and (0,3) | (1,2) and (1,3) facing left, (0,4) facing up | B6 to B9 |
| Computer, (3,1) | (3,2) facing up | B10 to B14 |

The lamp, the bin, the seat, the painting and the plant say nothing (output room).

- **B6** Bed: the controls lock and the screen fades to black and back in 2 seconds. Half a second later, 151
  frames after the key press, the text is "You awake fully rested!" (output "bed"; bed-30.png, bed-text-1.png).
- **B7** The bed heals each monster to full HP, a fainted one too, and takes its status away. That happens after
  the text is closed, not while it is dark: with the text open Rockitten still has 1 HP (output "hp while the
  text is open", "after bed").
- **B8** After the bed, `teleport_faint` is `spyder_bedroom`, (6,5) (output "after bed"). A player whose
  monsters all faint on Route 1 wakes there, facing down, with all monsters at full HP and no text (output
  "fainted on Route 1").
- **B9** The bed works the same each time (output "bed again").
- **B10** Computer: a small menu in the middle of the screen (computer-empty.png). It has these options, in this
  order, each only if its condition holds (output pc):

  | Option | Shown if |
  |---|---|
  | PICK UP TUXEMON | a monster is in storage. From source, not observed: tuxemon/computer.py:119 |
  | DROP OFF TUXEMON | 2 or more monsters in the party |
  | PICK UP ITEM | an item is in storage. From source, not observed: tuxemon/computer.py:147 |
  | DROP OFF ITEM | 2 or more kinds of item in the bag |
  | MULTIPLAYER | always |
  | LOG OFF | always |

- **B11** MULTIPLAYER says "This feature is not yet implemented." and goes back to the menu (output pc).
- **B12** LOG OFF closes the menu and the player can walk. The cancel and menu keys do not close it (output pc).
- **B13** With `kernelquest` at `yes` there is no menu. The text is "Kernel panic - not syncing: Fatal Machine
  check" (computer-kernel-1.png). With `done` or no value the menu is back (output kernel).
- **B14** What the storage screens do belongs to STORY-0248.

### Every event of the map

| Event | Here |
|---|---|
| Go Downstairs | B4 |
| Resting in Bed | B6 to B9 |
| Use Computer, Use Computer Kernel | B10 to B13 |
| Play Music | B3 |
| Intro Question, No Intro, Spyder Intro | `baseline/event/bedroom-advert` |

### The state before the intro

- **B15** While `spyder_intro` is not set the player never walks here: the question covers the screen, and each
  answer leads to the scoop (`baseline/event/bedroom-advert`). So there is no second walkability export.
  `walkability.py --var spyder_intro=` stops with "an event moved the player to spyder_paper_scoop".

## Notes

- `cut_off_by_npcs` in reach.json lists (0,4). No character is there: it is where the export put the player.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_walls, core_indoor_stairs, core_indoor_floors, core_set
pieces. Ours are in public/assets/maps/ with the same names. They were not compared.

## Reproduce

```bash
for a in room kernel pc; do baseline/tools/run baseline/map/spyder_bedroom/capture.py $a; done
baseline/tools/run baseline/tools/walkability.py spyder_bedroom --verify
```
