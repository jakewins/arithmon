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

## Merging other branches with STORY-0405

From the reviewer's test merges, 2026-12-30. None of these branches was on `main` at 0ad9a5c, so none of the steps is done. Each branch still has `updateSaveLocation` and `saveGame()` in `OverworldScene.init`. Remove both at every merge, or saving at map changes comes back.

- **movement (0400)**, conflict in OverworldScene.ts: also remove the save in `leaveClosedTile`. `saveHere(slot, screenshot)` should use `restTile(walker)`, because upstream finishes the step and saves the next tile. Keep the `spyder_brideswood` redirect, and test it with a load from a slot. Added by the builder: `leaveClosedSaveTile` moves a save from the old Cotton Town to the entrance if its tile is closed, with `walkGrid`. Keep it before `leaveClosedTile`, or give the entrance to `rescueTile`.
- **items (0257)**, conflicts in save.ts, save.test.ts, CREDITS.md: move the loading of `inventory` and `npcBags` into `restoreParts`, and write `npcBags` in `saveGame`. Keep unknown items in the bag. Port its tests to the slot API.
- **events (0237)**, save.ts, save.test.ts: put `battleResults ?? resultsFromOldSave(battleOutcomes ?? {})` in `restoreParts`, and drop `battleOutcomes` from `saveGame`. Port its tests.
- **math (0502)**, save.ts, save.test.ts: replace the skill `Object.assign` and `skillEncounter` lines with `skillTree.restore(...)`, after `resetGame()`. Port its test.
- **scenes (0247)**, OverworldScene.ts: keep only `restoreLook(session.player)` from its side of the conflict.
- **dialog (0244)**, main.ts, TitleScene.ts, engine-audit.yaml, event-engine.test.ts, translatedDialogChoice.ts: keep both `audio` and `dom` in main.ts, and our save import plus `preloadWindowArt`. It draws windows on a layer above the canvas, so check the slot screens against it. Both use the texture key `menu-arrow` for the same file.
