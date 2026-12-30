# QA: save and load

**Verdict: PASS**

- Baselines: baseline/ui/save-and-load, baseline/mechanic/saving (upstream c6b44db11, which is current). Both were run again in the first review and gave the same facts.
- Our commit: 286ee20, on `main` 193dcaa. The full key, tile and screen checks ran on 17a122e, the same save code on `main` 91eeeac; old saves, dialogs, stairs, music, unknown maps, held keys and 40 key plans ran again on 286ee20.
- Second review. The first one, at 2452b20, was NEEDS FIX (saving B11)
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
| B11 NPCs, events and music start again | pass | The old tune stops at once and the tune of the map starts, also on the same map |
| B12 The player can walk at once | pass | Only the world scene runs |
| B13 Load from the title | pass | |
| B14 New Game | pass | All stored text is the same, the new game starts clean |
| B15 Bond | pass | It goes back to the start value. Ours is 0 and not 25: STORY-0246 |

## Old saves

Made by the running code of 731c885 (the first that saved), 8bf06e0, c874b0f, ec18a5b, ef53ba0 and 0cd1b1a: party of 6, all monsters in storage, all items, 300 variables, 80 battle results, all skills, a look, and a place after a defeat. 0cd1b1a also had bags of other characters, and battle results with place, turns and time. Loaded from the title with keys, saved to slot 2, page loaded again, slot 2 loaded, saved to slot 6, then slot 1 overwritten. A load does not change the stored text. Every field was the same, except:

- The 15 monsters that are not in the game now are left out, from the party too, and are gone after the next save. In all 621 commits of `main` they appear only in the monster list, the sounds and the texts. Two of them evolve, only into others of the 15, and no event ran `evolution`. So no player could own one.
- HP above today's maximum is cut to it (731c885, 8bf06e0). The monster values changed on `main`.
- Skills get `passed`, and skills that are new start at 0, as on `main`.

`cotton_town` loads as `spyder_cotton_town`. An unknown map is refused, the list stays open, and the running game does not change.

## Places

- 21 solid tiles on 7 maps: the player can always walk, at most 8 tiles away. Paper Town (11,12) goes to the manor's door at (10,12), so the player ends in the manor.
- Mid-step: 40 saves in 4 directions, all on the tile where the step ends. In 8 of them the menu opened on the first frame of a step. `main` drops such a step when the key is up, so the player is then one tile behind the saved one. Both are open tiles.
- Both flashbacks with 3 looks: no menu in them, they end, and the player is visible and can walk.

## Attempts to lose a save

| Attempt | Result |
|---------|--------|
| 40 times confirm, 5 to 220 ms apart | Slot 1 is overwritten with a good save, others the same, none deleted |
| Up or Down held while the question opens | The cursor stays on OVERWRITE. Upstream repeats a held key |
| Page closed 0, 5 and 20 ms after OVERWRITE | A complete save |
| Storage full or blocked | Told to the player, the old save stays |
| Seven damaged saves | Not changed, and none stops the game |
| 220 random key plans without DELETE, hangs of 0 to 500 ms, some with held keys | None deleted, none wrote a slot that its keys did not choose. No press counted twice |
| Hangs and held keys on the way in and out | One press on Save or Load opens the list only. Two at once change no save |
| Text box or choice open behind the slot screens (forced) | Hidden behind the list, the question and "Saved!", then back. A load leaves none behind |

An old tab does overwrite slot 1 at its next map change (seen with two built versions on one site). After a reload it does not.

## When saving is possible

As upstream: not in a dialog, a battle or with locked controls; possible right after a battle and while walking. `localStorage` is written by `saveGame`, `deleteSave` and the sound settings only. `saveGame` is called by the Save screen and the `autosave` action, which no event of ours uses.

## Pictures

In `qa/`, upstream left and ours right. Also seen at 390x844, 844x390, 320x568 and 1920x1080: no text overlaps or is cut off. Boxes measured for three full rows.

## Deliberate differences

- A save alone in slot 4 to 6 can be loaded, and Load without saves or with a damaged save does not stop the game. Accepted: upstream's faults would lose a child's game, and no rule changes.
- Our small font, and the look of the pause menu and the title. Accepted: STORY-0250 has these.

## Seen, not from this story (STORY-0404)

- The pause menu and the title can lose a quick tap. Nothing happens then.
- The pause menu counts a key that is still held. Confirm held on "Saved!" can open the list again, and it stops there. Back held can close the menu too, as from the bag.

## Not checked

- Browsers other than Chromium, private windows, a real phone.
- Saves with a trainer battle won in play. Battle results were set in the session.
- The test with an old and a new tab was not repeated.
- The child's own save. We have no copy.
