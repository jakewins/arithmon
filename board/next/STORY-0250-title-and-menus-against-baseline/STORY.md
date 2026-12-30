# STORY-0250: title-and-menus-against-baseline

## Description

Several screens exist and have never been compared with upstream: title, party, monster page, bag, journal, pause menu. Saving is STORY-0405. Compare them and fix what differs.

Covers: screen:title, screen:party, screen:monster-info, screen:journal, screen:pause-menu, action:open_journal, action:set_tuxepedia, condition:has_tuxepedia
Depends on: none
Touches: src/game/scenes/TitleScene.ts, src/game/scenes/PartyScreen.ts, src/game/scenes/PauseMenuScene.ts, src/game/scenes/JournalScene.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/states/start.py
- tuxemon/states/monster_menu.py (the party from TUXEMON)
- tuxemon/states/monster_moves.py
- tuxemon/states/character.py and tuxemon/states/party.py (the player's card and the page beside it)
- tuxemon/states/monster_info.py
- tuxemon/states/journal_choice.py, tuxemon/states/journal_state.py and tuxemon/states/journal_info.py
- tuxemon/states/world_menus.py and tuxemon/world/manager.py
- tuxemon/states/control_state.py
- tuxemon/states/save_and_load.py

## Our files

- `src/game/scenes/TitleScene.ts`
- `src/game/scenes/PartyScreen.ts`
- `src/game/scenes/PauseMenuScene.ts`
- `src/game/scenes/JournalScene.ts`

## What to build

- Compare each screen with its baseline and fix order, wording, layout and keys.
- Leave room in the pause menu for missions (0275) and the phone (0265). They appear when the player has them.
- `set_tuxepedia` marks a monster as seen or caught.

## Baselines to capture

- `baseline/ui/title`
- `baseline/ui/party`
- `baseline/ui/monster-info`
- `baseline/ui/monster-moves`
- `baseline/ui/player-card`
- `baseline/ui/options`
- `baseline/ui/journal`
- `baseline/ui/pause-menu`
- `baseline/ui/save-and-load`, from STORY-0405

## Out of scope

- Options that make no sense in a browser. More than one save.

## Acceptance Criteria

- [ ] The title "Tuxemon: Spyder and the Cathedral" fits on the title screen. Today it runs off the right edge.
      Upstream's title screen has no name on it; the name is the first of three campaigns after New Game.
- [ ] Each screen matches its baseline or the difference is written down as our choice, with the reason.
- [ ] The party order can be changed and survives a save.
- [ ] Every screen can be used with the keyboard alone, and closing it returns to the same place.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
