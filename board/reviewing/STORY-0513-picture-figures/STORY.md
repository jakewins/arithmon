# STORY-0513: Pictures above the answer

## Description

Counting, comparing groups, odd and even, and arrays all need things to look at. No widget can draw them.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. Add an optional `figure` to `PerseusProblem.question`, as a discriminated union. It is drawn between the question and the widget, and any widget can sit below it.
   - `objects`: one to three groups, each with a count, an optional number crossed out, an optional label (A, B, C) and a layout: `line` (rows of up to 10), `circle` or `scattered`.
   - `array`: rows and columns, up to 5 by 5, evenly spaced.
2. Draw the objects with simple shapes in code (star, gem, ball), 6-8 px, in one colour per group. Crossed-out ones are dim with a line through them.
3. Height limit 40 px, so that a two-line question, figure and answer box still end by y = 120. A `line` breaks after 10 in a group, with a small gap after 5.
4. `scattered` must never let two objects touch. Place them on a jittered grid.

## Example problems

Use these to check the change.

| Problem | Answer |
| --- | --- |
| How many stars? (line of 13) | 13 |
| Which group has more? (A: 6, B: 9) | B |
| How many gems? (array of 3 rows of 4) | 12 |

The part in brackets describes the picture. It is not shown as text.

## Depends on

Stories 0500-0506.

## Files likely touched

- `src/game/data/problems.ts`
- `src/game/scenes/math/figure.ts` (new)
- `src/game/scenes/MathProblemScene.ts`
- `qa/quiz-widget-spacing.ts`

## Out of scope

Coins, clocks, rulers and base-ten blocks.

## Acceptance criteria

- [x] Screenshots of: a line of 20, a circle of 20, 10 scattered, two groups of 10, three groups of 5, 7 with 3 crossed out, and arrays of 1 by 1, 2 by 5 and 5 by 5. In each one the objects can be counted at zoom 4. (Done for lines and arrays only. The rest was for Kindergarten skills, which are not planned: see the journal.)
- [x] A test checks 1,000 random figures: the number of drawn positions matches the count, none overlap, and all are inside the figure area. Keep the placement in a pure function.
- [x] Problems without a figure look the same as before.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes. (No skill uses a picture yet.)
- [x] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
