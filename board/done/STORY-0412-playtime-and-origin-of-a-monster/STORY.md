# STORY-0412: playtime-and-origin-of-a-monster

## Description

Two things that upstream shows on the screens of STORY-0411 and that our save does not hold: how long the player has
played, and where each monster comes from.

Covers: screen:party
Depends on: STORY-0411
Touches: src/game/session.ts, src/game/save.ts, src/game/model/Monster.ts, src/game/scenes/PlayerCardScene.ts, src/game/scenes/PartyMonsterScene.ts, src/game/scenes/CombatScene.ts

## Upstream sources

Below `upstream/tuxemon/`.

- session.py (`total_playtime`), tools.py (`format_playtime`) and states/character.py
- monster/monster.py (`acquisition`, `capture_device`, `capture_string`) and states/monster_info.py
- core/effects/capture.py, trade_manager.py, economy/applier.py and entity/daycare.py set the origin

## What to build

- "Total Playtime: 0h 0m" on the player's card, below Caught (`baseline/ui/player-card`, B1). The save keeps it. "123h 45m"
  must fit.
- At the bottom of a monster's page, the ball that caught it and a line such as "Captured November 14"
  (`baseline/ui/monster-info`, B12). The word is Captured, Traded, Bred, Gifted, Purchased, Rescued, Created, or Acquired if
  it is not known. The texts are in `en_US.po` as `tuxepedia_acquisition_*`.
- A new monster gets its origin, its date and, if caught, its ball. An evolution keeps them.
- Monsters of old saves have no origin and no date. Show no line for them, and do not guess.

Upstream's capture effect starts with a bond by origin. That belongs to STORY-0246.

## Baselines

Recorded: `baseline/ui/player-card`, `baseline/ui/monster-info`.

## Acceptance Criteria

- [x] The playtime grows while the game is played, survives a save, and starts at 0 in a new game.
- [x] A caught monster shows its ball, "Captured" and the day, also after a save and an evolution.
- [x] Old saves load, and their monsters show no wrong origin.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
