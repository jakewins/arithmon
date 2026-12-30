# STORY-0249: battle-flow-against-baseline

## Description

Every trainer from Billie on goes through the battle screen, but nobody has compared it with upstream since it was built. Dark Power and math problems are ours by design. The rest should follow upstream: order of turns, hits, damage, experience, money, catching, running away, and what the screen shows.

Covers: screen:combat, screen:level-up, condition:char_defeated
Depends on: STORY-0242
Touches: src/game/scenes/CombatScene.ts, src/game/combat/machine.ts, src/game/combat/formula.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/states/combat_state.py
- tuxemon/formula.py
- tuxemon/combat
- tuxemon/states/level_up.py

## Our files

- `src/game/scenes/CombatScene.ts`
- `src/game/combat/machine.ts`
- `src/game/combat/formula.ts`

## What to build

- Write down in the baseline which parts are ours by design, so QA does not report them.
- Compare turn order, accuracy, damage, element multipliers, experience and money, and catch chance. Fix what differs.
- Compare the screen's layout, health bars, messages and the end of a battle.

## Baselines to capture

- `baseline/battle/first_fight_billie`
- `baseline/battle/wild-route1`
- `baseline/ui/battle-screen`
- `baseline/mechanic/catching`
- `baseline/mechanic/experience`

## Out of scope

- Effects of single techniques (0267 to 0270). The math problems.

## Acceptance Criteria

- [ ] Tests give upstream's numbers for damage, experience and catch chance on five worked examples taken from the baseline.
- [ ] Billie's first fight and a wild fight on Route 1 match the baseline apart from Dark Power and math.
- [ ] Beating a trainer pays upstream's reward.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
