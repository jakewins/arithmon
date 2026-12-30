# STORY-0268: statuses-that-hurt-or-heal

## Description

Upstream's techniques give 30 statuses. We have poison, burn and sleep. This story brings the first half: those that take or give health each turn, or change stats.

Covers: mechanic:statuses, statuses:\*
Depends on: STORY-0267
Touches: src/game/data/statuses.ts, src/game/combat/statusHandler.ts, src/game/combat/techniqueExecutor.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/status
- tuxemon/status
- tuxemon/core/effects

## Our files

- `src/game/data/statuses.ts`
- `src/game/combat/statusHandler.ts`
- `src/game/combat/techniqueExecutor.ts`

## What to build

- Generate the records. Check our three by hand-made numbers against upstream's.
- Burn, poison, festering, recover, lifeleech, wasting, softened, hardshell, sniping, focused, enraged, charging, chargedup, exhausted, slow, elementalshield.
- Replacing one status by another, how long they last, and whether they stay after battle.
- `struggle` when nothing else can be used.

## Baselines to capture

- `baseline/battle/status-damage`
- `baseline/ui/status-icons`

## Out of scope

- The other half (0269).

## Acceptance Criteria

- [x] Tests for each status run five turns and match upstream's numbers.
- [x] Icons show in battle and in the party.
- [x] Walking with poison or a burn costs no health. Upstream takes 1 health once, by mistake: see the baseline, B11.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
