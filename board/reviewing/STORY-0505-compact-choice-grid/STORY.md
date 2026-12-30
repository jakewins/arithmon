# STORY-0505: Two-column grid for short choices

## Description

Four stacked choices take 56 px. Under a four-line word problem they reach y = 132 and the feedback line covers the last one. Grade 2 word problems are longer.

## Standard

None directly. This is shared work that the skill stories need.

## What to build

1. When every choice is 11 characters or fewer, place them in two columns. Three choices leave the last cell empty; two choices sit side by side.
2. All four arrow keys move the highlight. Keep Enter, space, `z`, mouse and the debug index as they are, with the index in reading order.
3. Longer choices stay stacked.
4. Always show "True" then "False" in 1.OA.D.7, instead of shuffling them.

## Depends on

Stories 0504.

## Files likely touched

- `src/game/scenes/math/radio.ts`
- `qa/quiz-widget-spacing.ts`
- `src/game/data/skills/1-oa-d7.ts`

## Out of scope

New choice types.

## Acceptance criteria

- [x] A five-line question with four numeric choices fits, with the feedback line clear.
- [x] Arrow keys reach every choice with two, three and four choices.
- [x] All radio variants of the 14 skills pass `qa/math-variants.ts`.
- [x] For every skill this story touches, a test samples at least 1,000 problems, works out each answer again from the shown text, and checks the answer and the number range. The bulk test in `skill-generators.test.ts` passes for all nodes.
- [x] Screenshots from the running game show every widget and problem variant that this story touches. The text fits and reads well.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` pass.
