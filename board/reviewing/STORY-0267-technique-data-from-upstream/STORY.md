# STORY-0267: technique-data-from-upstream

## Description

235 techniques are in reach of the campaign's monsters. 190 differ from upstream and eight are missing. Ours know only melee and ranged; upstream also has reach, reliable, touch and special, which use other stats.

Covers: techniques:*
Depends on: STORY-0242, STORY-0249
Touches: src/game/data/techniques.ts, src/game/combat/formula.ts, src/game/combat/techniqueExecutor.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- db/technique
- tuxemon/formula.py
- tuxemon/technique

## Our files

- `src/game/data/techniques.ts`
- `src/game/combat/formula.ts`
- `src/game/combat/techniqueExecutor.ts`

## What to build

- A script that writes the technique records with element, power, accuracy, range, potency, speed and effects as data.
- Damage by range with upstream's stats.
- The 20 techniques with our old names (scratch, tackle, ember and others) have no text on the page of the techniques.
  Give them upstream's technique, or a text. Show the icon of the speed there (`baseline/ui/monster-moves`, B3).
- Turn upstream's recharge into a Dark Power cost by one written rule, so all costs follow it.
- Until 0268 to 0270 land, an effect we lack does nothing and is listed by a test.

## Baselines to capture

- `baseline/mechanic/damage-ranges`
- `baseline/battle/technique-order`

## Out of scope

- The effects themselves.

## Acceptance Criteria

- [x] The inventory shows element, power, accuracy and range as equal for all 235.
- [x] Tests compare damage for each range with upstream's formula.
- [x] Saves that name old techniques load.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
