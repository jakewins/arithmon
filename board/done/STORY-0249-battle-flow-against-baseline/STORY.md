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

`battle/battle-flow` was added, for the order of turns and the like. `ui/battle-screen` moved to STORY-0408 with
the picture itself. `mechanic/catching` is `baseline/item/tuxeball`.

## Out of scope

- Effects of single techniques (0267 to 0270). The math problems.

## Acceptance Criteria

- [x] Tests give upstream's numbers for damage, experience and catch chance on five worked examples taken from the baseline.
- [x] Billie's first fight and a wild fight on Route 1 match the baseline apart from Dark Power and math.
- [x] Wild battles give upstream's experience, `loser XP // loser level * exp_req_mod` (`tuxemon/combat/experience_strategies.py`), checked against the table below.
- [x] Beating a trainer pays upstream's reward.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Experience in the wild, for reference

From the review of STORY-0242: the average for one wild battle, computed from the encounter tables. "Ours"
uses the made-up `baseXpYield`, which this story replaces. In the wild, upstream's formula comes to the loser's
level squared, times 3.

| | ours before 0242 | ours after 0242 | upstream's formula |
|---|---|---|---|
| Route 1, day / night | 31 / 31 | 36 / 48 | 29 / 50 |
| Route 2, day / night | 52 / 64 | 55 / 69 | 67 / 104 |
| Route 5, day / night | 248 / 248 | 258 / 300 | 1161 / 1338 |
