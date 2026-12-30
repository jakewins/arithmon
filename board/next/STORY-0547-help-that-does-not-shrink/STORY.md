# STORY-0547: help-that-does-not-shrink

## Description

Each new skill takes turns away from the easy ones. A player who struggles (85% right in kindergarten, 40% in grade 1) had 25.2% easy problems and 51.4% right answers with 14 skills, and has 19.4% and 48.8% with 19. The limit in the test was worked out again each time, so it followed the loss. Grade 2 adds more than 20 skills. From the review of STORY-0546.

Depends on: STORY-0546. Do it before the first grade 2 skill.
Touches: src/game/skilltree.ts, src/__tests__/skilltree.test.ts

## What to build

- Limits that don't move when skills are added, for the struggling player: at least 48% right answers, and never more than 9 wrong ones in a row in the usual game. They replace the share that was lowered from 22.5% to 18.5%.
- A rule that holds them with any number of skills. For example: how many hard skills are open for practice at once depends on how he does, not on how many exist.
- A cap on how long a known skill can wait, about 60 problems of its own waiting time, so that a strong player still gets each skill now and then.
- As small as possible: a change of the existing weights, not a second system.

## Acceptance Criteria

- [ ] With 19 skills, and with all planned skills of SKILLTREE.md as stand-ins, the struggling player stays within both limits.
- [ ] A player at 85% with all kindergarten skills mastered gets at most 12% kindergarten problems, as after STORY-0546.
- [ ] A player who is strong in one branch and weak in the other gets at least as many right answers as after STORY-0546 (55%).
- [ ] With all planned skills, a player at 97% waits at most about 170 problems for any known skill.
- [ ] A skill that he forgets comes back within 10 problems of the first miss.
- [ ] Saves from `main` load without any change in progress, and no open skill closes.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
