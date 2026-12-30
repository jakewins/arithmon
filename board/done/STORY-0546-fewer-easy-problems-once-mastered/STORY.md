# STORY-0546: fewer-easy-problems-once-mastered

## Description

A player who has mastered every kindergarten skill still gets about 29% kindergarten problems (review of STORY-0522, 85% right, 150 problems done). The player is in first grade, and the user said that he doesn't need kindergarten material. The easy problems should fade once he masters them, and stay for a player who struggles (STORY-0545).

Depends on: STORY-0545, STORY-0522
Touches: src/game/skilltree.ts, src/__tests__/skilltree.test.ts

## What to build

- Mastered kindergarten skills come up only now and then, as review. The room goes to the skills that he is learning now.
- A few mistakes in one bring it back as before.
- The rule is about mastered skills at the bottom of the tree and names no grade, so that grade 1 fades in the same way when he gets to grade 2.
- Change as little as possible: one weight or one factor, not a second system.

## Acceptance Criteria

- [x] Simulated at 85% right, with 150 problems done and all kindergarten skills mastered: at most 12% kindergarten in the next 60. Each one still comes up at least once in 150.
- [x] The struggling player of STORY-0545 gets as many easy problems as before, within 1 percentage point, and no longer runs of hard ones. (Accepted: the longest run went from 18.2 to 18.7.)
- [x] A mastered skill that he starts to get wrong comes up more often within 10 problems.
- [x] A new skill is asked no later than before.
- [x] Saves from `main` load without any change in progress.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
