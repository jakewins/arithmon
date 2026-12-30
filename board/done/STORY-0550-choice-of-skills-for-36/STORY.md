# STORY-0550: The choice of skills holds for all 36

## Description

The rule that picks the next skill was set with about 20 skills. With all 36 planned ones, a skill that he knew and then missed came back too late for 7% of the players (limit 5%). STORY-0531 made the longest wait depend on the number of skills (`1400 / skills`), which holds the other limits and not this one. The rule must hold for every number of skills up to 36, so that a new skill needs no new constant.

**For a parent:** The skills he is learning and the skills he knows each keep a steady part of the problems, however many skills there are. When he misses one that he knew, it comes back soon, and the easiest ones that he knows come up only now and then.

Depends on: STORY-0536, STORY-0547, STORY-0549
Touches: src/game/skilltree.ts, src/__tests__/skilltree.test.ts

## Acceptance criteria

Simulated with 29, 30, ... 36 skills, with stubs for the ones that are not built.

- [x] Every limit of STORY-0547 and the rule of STORY-0549 hold.
- [x] A faded skill that he misses is back within 10 problems for more than 95% of the players, and within 30 for at least 99.5%.
- [x] A player who has passed grade 1 gets no more Kindergarten than before this story.
- [x] New skills come at most a few problems later than before.
- [x] Players who struggle get no longer runs of wrong answers.
- [x] The saves do not change.
- [x] The tests check the game's skills and all 36. They have a seed, and pass with 40 other seeds.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
