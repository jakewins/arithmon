# STORY-0270: special-technique-effects

## Description

About 65 campaign techniques do more than damage or a status: splash damage, changing element, healing by share, several hits, hiding and coming back, removing a status, stealing money, swapping places.

Covers: mechanic:statuses
Depends on: STORY-0269
Touches: src/game/combat/techniqueExecutor.ts, src/game/combat/machine.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/core/effects
- db/technique

## Our files

- `src/game/combat/techniqueExecutor.ts`
- `src/game/combat/machine.ts`

## What to build

- `splash`, `switch`, `healing`, `prop_healing`, `multiattack`, `disappear`, `appear`, `remove`, `prop_damage`, `photogenesis`, `sacrifice`, `cooldown_modifier`, `transfer`, `money`, `reverse`, `foresight`, `scope`.

## Baselines to capture

- `baseline/battle/technique-special-effects`

## Out of scope

- Effects of techniques no campaign monster can learn.

## Acceptance Criteria

- [x] The list of effects we lack, from STORY-0267's test, is empty.
- [x] The inventory shows no campaign technique as `differs`, apart from ones whose journal entry explains why.
- [x] Two techniques of each kind were watched in the running game.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
