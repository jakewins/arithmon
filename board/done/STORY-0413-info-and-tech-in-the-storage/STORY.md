# STORY-0413: info-and-tech-in-the-storage

## Description

In the storage, the menu on a monster has INFO and TECH upstream. STORY-0411 built both pages for the party. This story
opens them for a monster that is stored. Today INFO in STORY-0248 opens the page of the tuxepedia, and TECH is missing.

Covers: screen:monster-storage
Depends on: STORY-0248, STORY-0411
Touches: src/game/scenes/StorageScene.ts

## Upstream sources

- `upstream/tuxemon/states/pc_kennel.py`

## Our files

- `src/game/scenes/StorageScene.ts`, `showFacts`
- `src/game/scenes/PartyMonsterScene.ts` and `src/game/scenes/TechniquesScene.ts`: both take any list of monsters.

## What to build

- INFO opens `PartyMonsterScene` with the stored monster, so that its own level, experience and values show.
- TECH opens `TechniquesScene` with it.
- Cancel goes back to the place it was opened from.

## Baselines

Recorded: `baseline/ui/monster-storage` (B12), `baseline/ui/monster-info`, `baseline/ui/monster-moves`.

## Acceptance Criteria

- [x] INFO and TECH on a stored monster show that monster's own values and techniques, and cancel goes back.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
