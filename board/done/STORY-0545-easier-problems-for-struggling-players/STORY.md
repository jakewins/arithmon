# STORY-0545: Enough easy problems for players who struggle

## Description

STORY-0502 keeps skills open after a miss. A skill that is missed often stays at box 0, which is asked most, so hard skills push out the easy ones. A player with 85% right in Kindergarten skills and 40% in grade 1 gets 16% Kindergarten problems in the first 500 (22% before 0502), and the longest run without one is 36 (27 before).

## What to build

Change how long a skill waits in each box (`BOX_WEIGHT`), so that such a player gets as many easy problems as before STORY-0502.

## Depends on

Stories 0502.

## Out of scope

The pass mark of two right answers in a row, and the rule that opens skills.

## Acceptance criteria

"Before" is the game without STORY-0502 (ef53ba0). All numbers are from simulations, within their noise.

- [x] The player above gets no fewer Kindergarten problems than before, with today's 14 skills and with the 42 planned.
- [x] A player with 80% right sees new skills no later than with STORY-0502 alone.
- [x] A test plays the game's own skills and fails with the old weights.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
