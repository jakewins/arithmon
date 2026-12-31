# STORY-0409: individual-values-and-training-points

## Description

Upstream gives each monster its own small numbers on top of its shape's stats. We have none, so two Rockitten of one level are the same, and a monster that fights a lot is no stronger than one that was caught at that level. Found in STORY-0249.

- Individual values, 0 to 15 for each stat by chance when the monster is made: built in STORY-0246 (`src/game/model/traits.ts`).
- Training points: a winner gets one in each stat where the loser's was higher (`baseline/mechanic/experience` B13).
- A stat is `base * (level + 7) + individual value + int(training points * level / 100)`, and then the tastes of STORY-0246.

Depends on: STORY-0246, STORY-0249
Touches: src/game/model/Monster.ts, src/game/save.ts, src/game/combat/machine.ts

## Baseline

- `baseline/mechanic/training-points`

## Upstream sources

- `upstream/tuxemon/monster/monster.py`, `upstream/tuxemon/combat/reward_system.py`, `upstream/mods/config_monster.yaml`

## Acceptance Criteria

- [x] Winners get training points with upstream's limits.
- [x] They are saved. Monsters from older saves load without a loss of health or stats.
- [x] Tests give upstream's stats for worked examples from a baseline.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
