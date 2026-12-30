# Journal

## 2026-12-30: built

The name entry and the choice of a monster are new, drawn as upstream's: `src/game/event/ui/nameEntry.ts` and
`monsterChoice.ts`. Everything below was done in the running game with real keys, unless it says otherwise. The
scripts are in `qa/local/scoop/` (gitignored).

### `baseline/event/scoop-queue`

One run from the title screen, a new game, with the tile, facing and time of everyone logged on each frame and
compared with the output of `capture.py`.

| Fact | Result |
|---|---|
| B1, B2 | Same: tiles, facings, sprites. Arrow and Escape do nothing |
| B3 | Same text and line breaks. The room is 16 pixels further left (STORY-0407) |
| B4 to B7 | Same tiles, facings and half seconds. Dante took another way of the same length before; `findPath` now takes upstream's |
| B8 | Same. The first press on B gives RedB |
| B9 to B11 | Same |
| B12, B13 | Same, for each of the five: picked, NO, another one, YES. `billie_choice` keeps the first |
| B14 to B19 | Same order, tiles and waits. Upstream shows each of the five on (6,10) for one frame, ours takes them away as they get there |
| B20, B21 | Same: (3,4), down, `music_home`, the new name, 500 money, no monster |
| B22 | Same. No event in the 2 seconds after, and the stairs lead to (0,2) downstairs |
| B23 | Same, only `sound_menu_select` |
| B24 (new) | Left out on purpose: the red dot |

### `baseline/ui/name-entry`

| Fact | Result |
|---|---|
| B1 to B4 | Same. 0.09% of the pixels differ from open.png |
| B5 | Same, up and down from each of the 68 keys, and a held key: 11 moves in 1.3 s |
| B6, B8, B9, B11 | Same. All ten names came |
| B7 | Same. 0.1% of the pixels differ from too-long.png |
| B10 | Same: the neutral list |
| B12 | Same, with one difference for SPACE, see below |
| B13 | Same. The menu was looked at, not measured against held.png |
| B14 | Same |

### `baseline/ui/choose-monster`

| Fact | Result |
|---|---|
| B1 to B3 | Same pixels in the window. The map behind it is off by STORY-0407 |
| B4 to B6 | Same moves as the output of `capture.py`, 12 each way |
| B7, B8 | Same for all five. Left and right do nothing on the page, and the journal does not change. The page differs as `baseline/ui/monster-info` says: our texts stay in their box |
| B9, B10 | Same |
| B11 | Upstream's formula, the one of the choice menu. Not measured frame by frame |
| B12 | Same, silent |

The page of each of the five has no text over other text or past the border (measured from the text boxes, and
looked at).

### `baseline/map/spyder_paper_scoop`

| Fact | Result |
|---|---|
| B1 | 0 tiles differ. 16 pixels further left: STORY-0407 |
| B2 | `qa/walkability.ts --live 24`: 0 differing steps, 49 of 49 live keys agree. It exits 1 for one thing, Dante's place, see B8 |
| B3, B4 | Same, both ways through the door |
| B5 | Same condition in our file. Not observed, as in the baseline: the player cannot walk then |
| B6, B7 | Same. The shopkeeper cannot be reached and nothing opens a shop |
| B8 | **Open, waits for STORY-0245.** Dante stands at (11,6) and does not wander |
| B9 to B11 | Same texts, order and variables in all six states. The state was set by script. Texts compared, not the dante-*.png pictures |
| Objects | Space pressed on each reachable tile in four directions (key events sent by script): the same 22 places react as in the baseline, and nothing else |
| B12, B13 | Same |
| B14 | Same |

`qa/draw-order.ts spyder_paper_scoop`: no faults.

### Slow frames and long names

- With hangs of 150, 300 and 500 ms in each frame, name entry, choice, page and YES/NO count each press once.
- Typing C, P or V in the name started a fight or a math problem (keys for developers). They now wait while an event runs.
- A name of 15 letters, W and M in turn, is still there after save and load. It fits in the dialog with the longest
  line around it, in a dialog with only names, and in "... used Tuxeball!" in battle. No menu shows the name.

### Deliberate differences

- SPACE is our confirm key, and upstream's is RETURN. So SPACE types a space only right after a typed letter.
- The first press in the name entry always counts. Upstream loses it if no key was held before.
- Dante and the shopkeeper stay while the screen fades. Upstream's vanish and come back in other places.
- No red dot while the controls are locked. It looks like a sign for developers.
- Keys only in both screens. Whether upstream takes the mouse there was not checked.
- Upstream may plan a path up a ledge that nobody can take. Ours goes around. It does not matter in the scoop.

Copied although it is odd: Billie keeps the first pick, the menu with one letter, two dialogs of Dante at once,
the shop that never sells.

### Baselines corrected

- name-entry B5 said that up does nothing on the whole top row. That is so only on A. `capture.py` now tries each key.
- scoop-queue B24, the red dot, was missing.

### Open criteria

- Walkability: exits 1 because of Dante's place (STORY-0245).
- Inventory: run again, 27 of 27 events match. Its output is not committed, as board/TEAM.md says.

## 2026-12-30: review passed

See `QA.md`. Rebased on `main` 2d0c317.

**Changed in the review:** a walker forgets its route at the last step. Before, an empty route stayed on it. That did
no harm here, but it broke a test of STORY-0245 in a trial merge.

## 2026-12-30: B8 closed by STORY-0245

Dante starts on (11,6) and wanders over the shop, a step a second. `qa/walkability.ts --live 24` has no differences and exits 0. See
`QA.md` of STORY-0245.
