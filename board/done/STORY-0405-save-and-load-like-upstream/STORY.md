# STORY-0405: save-and-load-like-upstream

## Description

The user wants saving to work the same as upstream, with no mechanics of our own. Until 2026-12-30 the pause menu's Save only showed "Saved!" and saved nothing. That is fixed, but the rest is still ours: one save, written over at every map change, and no way to choose.

Covers: screen:save-and-load (taken over from STORY-0250)
Depends on: none
Touches: src/game/save.ts, src/game/scenes/PauseMenuScene.ts, src/game/scenes/TitleScene.ts, src/game/scenes/OverworldScene.ts

## Upstream sources

- `upstream/tuxemon/states/save_and_load.py`, `states/start.py`
- `upstream/tuxemon/save_system/`
- `upstream/tuxemon/event/actions/save_game.py`, `autosave.py`

From source, not yet observed: three slots, each with the player's name and the time. Saving to a used slot asks overwrite, keep or delete. The place saved is where the player stands. The engine has an `autosave` action with its own slot, but no spyder event uses it, so resting and changing map do not save.

## What to build

- The save and load screens, the slots and the questions as upstream.
- Stop saving at map changes. Do this only in the same change as the slots, so nobody loses progress in between.
- The `autosave` action and the title's autosave entry, as upstream, though the campaign does not use them.
- The existing browser save becomes slot 1 and must load as before.

## Baselines to capture

- `baseline/ui/save-and-load`, at scale 5, with empty and used slots.
- `baseline/mechanic/saving`: when it saves and what comes back after loading, including place, facing, health, time, story and a rest in bed.

## Acceptance Criteria

- [x] A save from the live game appears in slot 1 and loads with party, items, money, story and skill progress unchanged.
- [x] Nothing saves except what saves upstream. Resting, battles and doors do not.
- [x] Load puts the player on the tile and facing they saved with.
- [x] A refused write (storage full or blocked) is shown to the player and keeps the old save.
- [x] New Game does not remove saves, if upstream does not.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
