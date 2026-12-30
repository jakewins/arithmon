# STORY-0269: statuses-that-hold-or-strike-back

## Description

The second half of the statuses: those that stop an action, hit back, or end a fight early.

Covers: mechanic:statuses
Depends on: STORY-0268
Touches: src/game/data/statuses.ts, src/game/combat/statusHandler.ts, src/game/combat/machine.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/status
- tuxemon/status

## Our files

- `src/game/data/statuses.ts`
- `src/game/combat/statusHandler.ts`
- `src/game/combat/machine.ts`

## What to build

- `noddingoff` (our sleep), blinded, charmed, confused, diehard, feedback, flinching, grabbed, harpooned, lockdown, prickly, retaliate, revenge, stuck, wild.
- Techniques that check for a status before they work.

## Baselines to capture

- `baseline/battle/status-control`

## Out of scope

- New statuses of our own.

## Acceptance Criteria

- [x] Tests for each status match upstream's rules, with fixed dice.
- [x] A held monster cannot be swapped where upstream forbids it, and the menu says why.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
