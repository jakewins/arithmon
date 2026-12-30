# STORY-0405 journal

## 2026-12-30: built

`src/game/scenes/SaveSlotsScene.ts` is the save screen and the load screen. `src/game/save.ts` has six slots and one
for the autosave. Slot 1 is the old key `arithmon_save` in the old format with a few optional fields, so there is
no migration that could fail or run twice.

The story said three slots, from source. Upstream has six, on two pages of three.

Evidence. Browser scripts ran headless on port 8093 with real key presses. They are throwaway scripts in `qa/local`.

| Criterion | Seen |
|---|---|
| Old save | Saves were made by the code at c874b0f and at 92cc7ec, with the page open while the server changed to the new code. Slot 1 loaded with the same party, items, money, variables, Dark Power, skills, battle results and place. The stored text did not change by starting four times, by loading or by New Game. The old code can also load a save of the new code. |
| Nothing else saves | No save after a rest in bed (3 to 48 HP), the real stairs, a teleport and wild battles. Only the pause menu and the `autosave` action call `saveGame`. |
| Place and facing | Saved and loaded at (13,9) left, (14,8) up and (15,9) right, from another map. |
| Refused write | With `setItem` throwing, and with a storage that was really full: "There was a problem saving!", and all saves as before. |
| New Game | The save in slot 1 was the same after New Game. |
| Checks | format, lint, tsc and 552 tests pass. |

Differences from upstream, all on purpose:

- Upstream's load screen cannot reach a save that is alone in slot 4 to 6. Ours can.
- Upstream stops with an error on Load without saves or with a damaged save. Ours shows the slots. A damaged one can
  be overwritten or deleted, but not loaded.
- The bond of a monster is not in our save: STORY-0246 adds it. Upstream has it in the file but goes back to the start
  value on load. Ours goes back too, but to 0 and not 25.
- Text is in our small font. The pause menu and the title keep their own look.

Not checked: trainer battles for saves in the browser, a browser other than Chromium, private windows, and the
`autosave` action in the browser (a unit test covers it).

Found, not changed: `qa/campaign-intro-playthrough.ts` fails in phase 4 on `main` too ("expected downstairs (0,2)").

## 2026-12-30: review, needs fix

Rebased on `main` 290c909. `QA.md` has the evidence. Old saves, slots, questions and failed writes are good: no attempt lost a save. Three todos:

1. A load does not stop the music (saving B11).
2. A save on a map that the game does not have stops the game until a reload. `main` does too.
3. The journal must name STORY-0246 for the bond.

Slot 1 keeps the old key, and that is right. A new key would hide what an old tab saves, which is the newest game if the family uses one tab.

## 2026-12-30: the three todos of the review

Rebased on `main` at 0ad9a5c. In `save.ts`, a monster that the game does not have is left out, as `main` now does, also in
the kennels. The rest of the save loads. A load does not change the slot, but the next save there drops that monster.

1. **Music.** `loadGame` stops the tune at once with `cutMusic`, also one that still fades. Web Audio calls seen on Load:
   - Paper Town on Paper Town: stop now, and the same tune starts again.
   - `spyder_cotton_house1` from Paper Town: stop now, and then silence.
   - Soon after a map change: both tunes stop now, and the town's tune starts.
   - A load that fails does not touch the tune.
2. **Unknown map.** Such a save is refused, from the title and in the world. The list stays and works, and the save does
   not change. Of all keys that `maps.ts` ever had, only `cotton_town` is gone (last on 2026-05-17). It now loads as
   `spyder_cotton_town`. If the saved tile is closed there, the player starts at (24,39), where Route 1 comes in.
   The old game saved the tile of arrival. For all 12 such tiles of the old town: the load worked, the player could walk,
   there was a way to the entrance and back, and the slot did not change. 11 kept their tile, (38,18) went to the entrance.
3. **Bond.** The list above names STORY-0246.

The migration tests with c874b0f and 92cc7ec, the save, title and failure checks of the first round, and
`qa/title-screen-test.ts` pass again.

Not checked: how the cut in the music sounds. The old Cotton Town save was today's save with the old key and tile, not one
written by the game of that week.

## 2026-12-30: merged with `main`, and todo 04

On `main` at 0cd1b1a, with STORY-0237, 0247, 0257, 0400, 0401 and 0502. The code commits are now one commit.

**Todo 04, replayed keys.** Seen before the fix: with quick presses in one frame, Down and confirm on the question deleted
the save, though that is KEEP. The slot screens and the question now use `onMenuKey`, and stop it as a screen starts to
close. X and Backspace now also go back, as in the bag.

| Test, real keys | With the guard | Without it |
|---|---|---|
| 14 key series in both screens and the question, hangs of 0, 150, 300 and 500 ms | 56 of 56 right | wrong slot or wrong answer at 150, 300 and 500 ms |
| `qa/title-screen-test.ts`: Down and confirm in one frame keep the save | pass | fails |

**Old saves on the merged code.** The running code of c874b0f, ec18a5b, 0ad9a5c and ec0298f wrote each save, with the page
open while the site changed. Each had a party of 6, every monster in storage, every item, 300 variables, 60 battles, all
skills, a look, a place after a defeat, money and Dark Power; ec0298f also had a bag of another character. All were the
same after the load, and after a save to slot 2, two starts and a load. Slot 1 did not change.

- 15 monsters of c874b0f and ec18a5b are not in the game now (STORY-0242) and are left out. No encounter or event of
  c874b0f had one, so a player cannot own one.
- Old Cotton Town: all 12 tiles of arrival and one solid tile load on a tile with a way out. `rescueTile` does this, so our
  entrance rule is gone. (10 to 16,38), among the pines, goes to row 36, and (38,17) and (38,18) go to (38,19).
- 15 tiles that are solid now, on 5 maps: each loads on an open tile nearby. Brideswood loads at (33,6), as STORY-0400 says.
- Inside both flashbacks, with the player hidden or not, and after one with the look `default`: the scene plays to its
  end, the player has the chosen look, is visible and can walk.

**When the save is made.**

- In mid-step, 8 times in 4 directions: the save has the tile where the step ends. The player also gets there after closing
  the menu, and starts there after a load.
- Right after the battle with Bjorn: the result, party, money and Dark Power are in the save and come back.
- In a scene the menu does not open, so there is no save.
- With a bubble: it stays after a save and is gone after a load, as upstream.
- A rest, a teleport, a wild battle and a trainer battle save nothing.

Not checked: a browser other than Chromium, a real phone, the text layer of STORY-0244 on the slot screens.

## Merging other branches with STORY-0405

From the reviewer's test merges, 2026-12-30.

Done in this rebase:

- [x] **movement (0400):** no save in `init` or `leaveClosedTile`. `saveHere` uses `restTile`. `rescueTile` replaces
  `leaveClosedSaveTile`. `CUT_OFF_MAP` stays and works for a load from a slot.
- [x] **items (0257):** `inventory` and `npcBags` are in `restoreParts`, and `saveGame` writes `npcBags`. Unknown items stay in
  the bag. Tests use the slots.
- [x] **events (0237):** `battleResults`, or `resultsFromOldSave`, in `restoreParts`. `saveGame` writes no `battleOutcomes`. Tests
  use the slots.
- [x] **math (0502):** `skillTree.restore` after `resetGame`. Tests use the slots.
- [x] **scenes (0247):** `restoreLook` in `init`.
- [x] **draw order (0401):** no conflict.

Still to do:

- **dialog (0244)**, main.ts, TitleScene.ts, engine-audit.yaml, event-engine.test.ts, translatedDialogChoice.ts: keep both
  `audio` and `dom` in main.ts, and our save import plus `preloadWindowArt`. It draws windows on a layer above the canvas,
  so check the slot screens against it. Both use the texture key `menu-arrow` for the same file.
- **Any other branch from before this story** can bring back `updateSaveLocation` and `saveGame()` in `OverworldScene.init`.
  Remove both, or saving at map changes comes back. `tsc` finds them.

## Second review passed, 2026-12-30

By the same reviewer, who did not write the change. Rebased on `main` 193dcaa, after dialog (0244) and math (0509 to 0511).
The one conflict was the imports in TitleScene.ts: ours, plus `preloadWindowArt`. That is the last open point of the merge
notes, and the text layer was tested with the slot screens. All four todos are fixed. Results and gaps are in QA.md.

- **To tell the user:** the game does not save by itself any more, so the child must use Save. Reload every open tab of the
  game after it goes live: an old tab still writes slot 1 at its next door.
- STORY-0404 has the pause menu's lost and held keys. They cannot change a save.
