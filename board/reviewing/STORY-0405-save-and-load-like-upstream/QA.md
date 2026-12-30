# QA: save and load

**Verdict: NEEDS FIX** (saving B11)

- Baselines: baseline/ui/save-and-load, baseline/mechanic/saving (upstream c6b44db11, which is current). Both were run again and gave the same facts.
- Our commit: 2452b20, on `main` 290c909
- QA by: the reviewer agent, who did not write the change

## Screens (baseline/ui/save-and-load)

Real key presses in one browser. Texts and cursor come from the scene.

| Fact | Result | Evidence |
|------|--------|----------|
| B1 SAVE, then LOAD | pass | Both in the pause menu, also without saves |
| B2 Window | pass | qa/save-used.png: same place and size as upstream |
| B3 Six slots, two pages | pass | "1/2", "2/2" |
| B4 Empty slot | pass | "Empty Slot" |
| B5 Used slot | pass | Slot, picture, 15 letters W, time |
| B6 Starts at slot 1 | pass | Also with only slot 2 or 3 used |
| B7, B8 Cursor and pages | pass | Same key series as upstream gives 3,2,1,2,4 and 5,6,1,3 |
| B9 Cancel | pass | The menu is back, cursor on Save or Load |
| B10 Save to an empty slot | pass | "Saved!"; cancel does nothing, confirm closes |
| B11 The question | pass | Starts on OVERWRITE; up gives DELETE, KEEP, OVERWRITE |
| B12 Overwrite, keep, cancel | pass | With KEEP and cancel the stored text is the same |
| B13 Delete | pass | No second question, cursor on the first slot |
| B14 Failed write | pass | With `setItem` throwing and with a storage that was really full |
| B15, B16 Load screen | pass | Same key series as upstream |
| B17 to B19 Upstream's faults | deliberate | See "Deliberate differences" |
| B20 to B23 Title and autosave | pass | All four cases of saves and autosave |
| B24 Sounds | pass | Counted for 8 keys |

## Saving (baseline/mechanic/saving)

| Fact | Result | Evidence |
|------|--------|----------|
| B1 Rest | pass | HP rose, no save |
| B2 Stairs | pass | (7,3) up with a key: downstairs (0,2), storage the same |
| B3 Battle | pass | Won a wild battle, no save |
| B4 `autosave` action | pass | Slot 0 only, no message; loads from the title |
| B5 What a save holds | pass | For what our game has. Bond: STORY-0246 |
| B6 Map, tile, facing | pass | From another map |
| B7 HP and status | pass | HP 7 and poison |
| B8 Money, items, place after a defeat | pass | Changed after the save, then back |
| B9 Variables | pass | The changed one is back, the new one is gone |
| B10 Time of day | pass | Set to night, day after the load; `update_time` uses the clock |
| B11 NPCs, events and music start again | fail | NPCs and scenes do. The music does not: todo 01 |
| B12 The player can walk at once | pass | Only the world scene runs |
| B13 Load from the title | pass | |
| B14 New Game | pass | All stored text is the same, the new game starts clean |
| B15 Bond | pass | It goes back to the start value. Ours is 0 and not 25: STORY-0246 |

## Old saves

Made by the running code of c874b0f, ec18a5b and ef53ba0: party of 6, all 261 monsters in storage, all items, 300 variables, 80 battle results, all 14 skills. Loaded from the title with keys, saved to slots 1, 2 and 5, page loaded again, and saved from there to 3 and 6. Every field was the same each time. A load does not change the stored text.

On a door tile, on a blocked tile, and in the scenes of the bedroom, the Scoop and the first fight, the game goes the same way as `main`.

## Attempts to lose a save

| Attempt | Result |
|---------|--------|
| 40 times confirm, 5 to 220 ms apart | Slot 1 is overwritten with a good save, others the same, none deleted |
| Up or Down held while the question opens | The cursor stays on OVERWRITE. Upstream repeats a held key |
| Page closed 0, 5 and 20 ms after OVERWRITE | A complete save |
| Storage full or blocked | Told to the player, the old save stays |
| Seven damaged saves | Not changed. Six do not stop the game, an unknown map does: todo 02 |

An old tab does overwrite slot 1 at its next map change (seen with two built versions on one site). After a reload it does not.

## When saving is possible

As upstream: not in a dialog, a battle or with locked controls; possible right after a battle and while walking. Seven saves while walking had the tile of the player. Upstream finishes the step behind the menu and saves the next tile; our player stops between tiles until STORY-0400.

## Pictures

In `qa/`, upstream left and ours right. Also seen at 390x844, 844x390 and 1920x1080: no text overlaps or is cut off. Boxes measured for three full rows.

## Deliberate differences

- A save alone in slot 4 to 6 can be loaded, and Load without saves or with a damaged save does not stop the game. Accepted: upstream's faults would lose a child's game, and no rule changes.
- Our small font, and the look of the pause menu and the title. Accepted: STORY-0250 has these.

## Not checked

- Browsers other than Chromium, private windows, a real phone.
- Saves with a trainer battle won in play. Battle results were set in the session.
