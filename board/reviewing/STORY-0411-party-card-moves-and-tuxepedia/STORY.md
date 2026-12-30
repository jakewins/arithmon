# STORY-0411: party-card-moves-and-tuxepedia

## Description

The second half of STORY-0250, which did the title, the pause menu and the options. This one brings the screens behind
the pause menu in line with their baselines: the party, the player's card, the techniques, the monster page of the
party and the tuxepedia. The user complained about overlapping content on such screens.

Covers: screen:party, screen:monster-info, screen:journal, action:open_journal, action:set_tuxepedia, condition:has_tuxepedia
Depends on: STORY-0250
Touches: src/game/scenes/PartyScreen.ts, src/game/scenes/JournalScene.ts, src/game/scenes/MonsterInfoScene.ts, src/game/scenes/PauseMenuScene.ts, src/game/scenes/OptionsScene.ts

## Upstream sources

Below `upstream/tuxemon/states/`.

- monster_menu.py (the party from TUXEMON) and monster_moves.py
- character.py and party.py (the player's card and the page beside it)
- monster_info.py
- journal_choice.py, journal_state.py and journal_info.py

## What to build

- Compare each screen with its baseline and fix order, wording, layout and keys. Give each baseline fact a result.
- The party's menu: MOVE, SORT, RELEASE and the rest as in `baseline/ui/party`.
- RELEASE asks as upstream, and never lets the last monster that can fight go. No monster may be released by mashed
  keys or by hangs of 150 to 500 ms. `askYesNo` in `src/game/ui/popup.ts` starts on NO and has upstream's box; use it
  with `src/game/ui/keys.ts`.
- PLAYER in the pause menu, above SAVE, opens the player's card. STORY-0250 left it out because it had no screen.
- UNIT in the options, once a screen shows a height or a weight in it.
- TUXEPEDIA opens the three screens of `baseline/ui/journal`. Today it opens our old JournalScene.
- `set_tuxepedia` marks a monster as seen or caught.
- Dark Power and the math skills are ours and stay, in a place that fits.

Faults of upstream that we do not copy. Each goes on the list of deliberate differences:

- Cancel during MOVE mixes up the party the next time.
- The last monster that can fight can be released.
- EQUIP destroys the item that the monster held, and RELEASE loses it.
- Long names in the tuxepedia are cut off.
- A long name runs under the health bar.
- The letters of the player's card are 3 pixels high.

## Baselines

Recorded: `baseline/ui/party`, `player-card`, `monster-moves`, `monster-info`, `journal`.

## Acceptance Criteria

- [x] Each screen matches its baseline, or the difference is written down as our choice, with the reason.
- [x] In every state of its baseline, with the longest names and the highest numbers: no overlap, nothing cut off.
- [ ] In the storage's menu on a monster, INFO opens `PartyMonsterScene` and TECH the moves page (`baseline/ui/monster-storage`, B12). It waits for
      STORY-0248 on `main`. `TechniquesScene` takes any list of monsters.
- [x] The party order can be changed and survives a save.
- [x] Mashed keys and hangs of 150 to 500 ms release no monster. The last monster that can fight stays.
- [x] Every screen can be used with the keyboard alone, and closing it returns to the same place.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
